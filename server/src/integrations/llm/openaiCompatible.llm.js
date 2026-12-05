import CircuitBreaker from 'opossum';
import { ILLMAdapter } from './llm.interface.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { MockLLMAdapter } from './mock.llm.js';

export class OpenAICompatibleLLMAdapter extends ILLMAdapter {
  constructor() {
    super();
    this.apiKey = env.LLM_API_KEY;
    this.baseUrl = (env.LLM_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, '');
    this.model =
      env.LLM_MODEL && !env.LLM_MODEL.startsWith('claude-') ? env.LLM_MODEL : 'openai/gpt-oss-20b';
    this.fallbackAdapter = new MockLLMAdapter();

    const breakerOptions = {
      timeout: 20000,
      errorThresholdPercentage: 50,
      resetTimeout: 30000,
    };

    this.breaker = new CircuitBreaker(this._callChatApi.bind(this), breakerOptions);
    this.breaker.fallback(async (options, error) => {
      logger.warn(
        { err: error?.message },
        '[OpenAICompatibleAdapter] Circuit open or call failed. Falling back to Mock LLM.'
      );
      return this.fallbackAdapter.generateText(options);
    });
  }

  async _callChatApi({
    prompt,
    systemPrompt = '',
    temperature = 0.2,
    maxTokens = 2048,
    jsonMode = false,
  }) {
    const messages = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const body = {
      model: this.model,
      messages,
      temperature,
      max_tokens: maxTokens,
    };
    if (jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`LLM HTTP ${response.status}: ${errText || response.statusText}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    return {
      text,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
      },
    };
  }

  async generateText(options) {
    if (!this.apiKey) {
      return this.fallbackAdapter.generateText(options);
    }
    return this.breaker.fire(options);
  }

  async generateStructured({ prompt, systemPrompt = '', schema }) {
    if (!this.apiKey) {
      return this.fallbackAdapter.generateStructured({ prompt, systemPrompt, schema });
    }

    const structuredPrompt = `${prompt}\n\nRespond ONLY with a valid JSON object matching the required schema.`;
    try {
      const res = await this._callChatApi({
        prompt: structuredPrompt,
        systemPrompt,
        temperature: 0.1,
        maxTokens: 2048,
        jsonMode: true,
      });

      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : res.text);
      const validated = schema ? schema.parse(parsed) : parsed;
      return { data: validated, usage: res.usage };
    } catch (err) {
      logger.warn(
        { err: err.message },
        '[OpenAICompatibleAdapter] Structured parsing failed, using fallback.'
      );
      return this.fallbackAdapter.generateStructured({ prompt, systemPrompt, schema });
    }
  }

  async streamText({ prompt, systemPrompt = '', onToken, onComplete, onError }) {
    if (!this.apiKey) {
      return this.fallbackAdapter.streamText({
        prompt,
        systemPrompt,
        onToken,
        onComplete,
        onError,
      });
    }

    try {
      const messages = [];
      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }
      messages.push({ role: 'user', content: prompt });

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0.4,
          max_tokens: 2048,
          stream: true,
        }),
      });

      if (!response.ok || !response.body) {
        const errText = await response.text().catch(() => '');
        throw new Error(`LLM Stream HTTP ${response.status}: ${errText || response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullText = '';
      let buffer = '';
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) {
          streamDone = true;
        } else {
          buffer += decoder.decode(value, { stream: true });
        }

        const lines = buffer.split('\n');
        buffer = streamDone ? '' : lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const raw = trimmed.slice(6).trim();
          if (raw === '[DONE]') {
            streamDone = true;
            break;
          }
          try {
            const data = JSON.parse(raw);
            const delta = data.choices?.[0]?.delta?.content;
            if (delta) {
              fullText += delta;
              if (onToken) onToken(delta);
            }
          } catch {
            // Ignore partial or non-JSON SSE chunks
          }
        }
      }

      const result = { fullText, usage: { promptTokens: 0, completionTokens: 0 } };
      if (onComplete) {
        await onComplete(result);
      }
      return result;
    } catch (err) {
      logger.warn(
        { err: err.message },
        '[OpenAICompatibleAdapter] Stream failed, using fallback stream'
      );
      return this.fallbackAdapter.streamText({
        prompt,
        systemPrompt,
        onToken,
        onComplete,
        onError,
      });
    }
  }
}

export default OpenAICompatibleLLMAdapter;
