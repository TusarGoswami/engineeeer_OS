import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

const DEFAULT_RATE = 0.95;
const DEFAULT_PITCH = 1.0;
const DEFAULT_VOLUME = 1.0;
const DEFAULT_LANG = 'en-US';

const NATURAL_VOICE_HINT =
  /natural|neural|google us english|aria|jenny|guy|samantha|ava|allison|daniel|serena|microsoft .* online/i;
const AVOID_VOICE_HINT =
  /espeak|whisper|zarvox|trinoids|albert|bad news|good news|bubbles|cello|deranged|hysterical|organ|boing/i;

/**
 * Strips markdown formatting symbols while preserving exact index mapping back
 * to the raw displayed message string for reliable boundary highlighting.
 */
export const buildSpeechPayload = (rawText = '') => {
  const input = String(rawText || '');
  if (!input) return { cleanText: '', cleanToRawIndex: [] };

  // Pre-normalize markdown links [label](url) -> label while keeping raw position anchored
  const chars = [];
  const map = [];

  let i = 0;
  while (i < input.length) {
    // Markdown link [label](url)
    if (input[i] === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (closeBracket > i + 1 && input[closeBracket + 1] === '(') {
        const closeParen = input.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          for (let j = i + 1; j < closeBracket; j++) {
            chars.push(input[j]);
            map.push(j);
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    const ch = input[i];
    // Skip raw markdown formatting punctuation (*, `, _, #)
    if (ch === '*' || ch === '`' || ch === '_' || ch === '#') {
      i++;
      continue;
    }

    // Collapse newlines into a single space for natural speech cadence
    if (ch === '\r' || ch === '\n') {
      if (chars.length > 0 && chars[chars.length - 1] !== ' ') {
        chars.push(' ');
        map.push(i);
      }
      i++;
      continue;
    }

    chars.push(ch);
    map.push(i);
    i++;
  }

  // Trim leading/trailing spaces while shifting offset map cleanly
  let start = 0;
  let end = chars.length;
  while (start < end && chars[start] === ' ') start++;
  while (end > start && chars[end - 1] === ' ') end--;

  return {
    cleanText: chars.slice(start, end).join(''),
    cleanToRawIndex: map.slice(start, end),
  };
};

/**
 * Split raw text into sentences paired with exact [start, end) character offsets.
 */
export const splitSentencesWithRanges = (rawText = '') => {
  const text = String(rawText || '');
  if (!text) return [];

  const ranges = [];
  const regex = /[^\n.!?]+(?:[.!?]+["')\]]*|\n+|$)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (!match[0]) {
      regex.lastIndex += 1;
      continue;
    }
    ranges.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return ranges.length > 0 ? ranges : [{ text, start: 0, end: text.length }];
};

/**
 * Choose a calm, neutral English voice from browser-provided voices without
 * depending on any specific OS voice being installed.
 */
export const selectPreferredEnglishVoice = (voices = [], preferredLang = DEFAULT_LANG) => {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const targetLower = String(preferredLang || DEFAULT_LANG).toLowerCase();
  const baseLang = targetLower.split('-')[0];

  const scored = voices
    .filter((v) => v && typeof v.lang === 'string')
    .map((voice, index) => {
      const voiceLang = voice.lang.toLowerCase();
      const voiceName = String(voice.name || '');
      let score = 0;

      if (voiceLang === targetLower) score += 50;
      else if (voiceLang.startsWith(`${baseLang}-`) || voiceLang === baseLang) score += 25;
      else return { voice, score: -999, index };

      if (NATURAL_VOICE_HINT.test(voiceName)) score += 30;
      if (AVOID_VOICE_HINT.test(voiceName)) score -= 60;
      if (voice.localService) score += 4;
      if (voice.default) score += 3;

      return { voice, score, index };
    })
    .filter((entry) => entry.score > -100)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  return scored.length > 0 ? scored[0].voice : null;
};

const getSpeechSynthesisApi = () => {
  if (typeof window === 'undefined') return null;
  if (!('speechSynthesis' in window) || !window.speechSynthesis) return null;
  if (typeof window.SpeechSynthesisUtterance !== 'function') return null;
  return window.speechSynthesis;
};

/**
 * Reusable browser-native Web Speech API synthesis hook supporting play, pause,
 * resume, replay, stop, voice auto-selection, boundary highlights, and StrictMode cleanup.
 */
export const useSpeechSynthesis = ({
  rate = DEFAULT_RATE,
  pitch = DEFAULT_PITCH,
  volume = DEFAULT_VOLUME,
  lang = DEFAULT_LANG,
} = {}) => {
  const synth = getSpeechSynthesisApi();
  const isSupported = Boolean(synth);

  const [voices, setVoices] = useState(() => {
    if (!synth) return [];
    try {
      return synth.getVoices?.() || [];
    } catch {
      return [];
    }
  });
  const [speechRate, setSpeechRate] = useState(rate);
  const [status, setStatus] = useState('idle'); // 'idle' | 'speaking' | 'paused' | 'completed'
  const [activeMessageId, setActiveMessageId] = useState(null);
  const [activeCharIndex, setActiveCharIndex] = useState(-1);
  const [boundaryTick, setBoundaryTick] = useState(0);
  const [error, setError] = useState(null);

  const utteranceRef = useRef(null);
  const tokenRef = useRef(0);
  const statusRef = useRef(status);
  const activeMessageIdRef = useRef(activeMessageId);

  statusRef.current = status;
  activeMessageIdRef.current = activeMessageId;

  const selectedVoice = useMemo(
    () => selectPreferredEnglishVoice(voices, lang),
    [voices, lang]
  );

  // Sync asynchronous voice loading across Chromium / Safari / Firefox
  useEffect(() => {
    const api = getSpeechSynthesisApi();
    if (!api) return undefined;

    const loadVoices = () => {
      try {
        const list = api.getVoices?.() || [];
        if (Array.isArray(list)) {
          setVoices(list);
        }
      } catch {
        // Voice loading errors fall back gracefully to browser default voice
      }
    };

    loadVoices();

    if (typeof api.addEventListener === 'function') {
      api.addEventListener('voiceschanged', loadVoices);
      return () => {
        api.removeEventListener?.('voiceschanged', loadVoices);
      };
    }

    const prevHandler = api.onvoiceschanged;
    api.onvoiceschanged = loadVoices;
    return () => {
      if (api.onvoiceschanged === loadVoices) {
        api.onvoiceschanged = prevHandler || null;
      }
    };
  }, []);

  const detachUtterance = useCallback((utterance) => {
    if (!utterance) return;
    utterance.onstart = null;
    utterance.onpause = null;
    utterance.onresume = null;
    utterance.onboundary = null;
    utterance.onend = null;
    utterance.onerror = null;
  }, []);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    detachUtterance(utteranceRef.current);
    utteranceRef.current = null;

    const api = getSpeechSynthesisApi();
    if (api) {
      try {
        api.cancel?.();
      } catch {
        // Ignore cancel failures
      }
    }

    setStatus('idle');
    setActiveMessageId(null);
    setActiveCharIndex(-1);
    setBoundaryTick(0);
    setError(null);
  }, [detachUtterance]);

  const resume = useCallback(() => {
    const api = getSpeechSynthesisApi();
    if (!api || statusRef.current !== 'paused') return;

    try {
      api.resume?.();
      setStatus('speaking');
    } catch {
      setError('Unable to resume playback.');
    }
  }, []);

  const pause = useCallback(() => {
    const api = getSpeechSynthesisApi();
    if (!api || statusRef.current !== 'speaking') return;

    try {
      api.pause?.();
      setStatus('paused');
    } catch {
      setError('Unable to pause playback.');
    }
  }, []);

  const startUtterance = useCallback(
    (text, messageId = 'default') => {
      const api = getSpeechSynthesisApi();
      if (!api) return;

      const { cleanText, cleanToRawIndex } = buildSpeechPayload(text);
      if (!cleanText) return;

      // Cancel any ongoing/paused speech before starting the next message cleanly
      tokenRef.current += 1;
      const myToken = tokenRef.current;
      detachUtterance(utteranceRef.current);
      utteranceRef.current = null;

      try {
        api.cancel?.();
      } catch {
        // Ignore cancel failure
      }

      try {
        const utterance = new window.SpeechSynthesisUtterance(cleanText);
        utterance.lang = lang;
        utterance.rate = speechRate;
        utterance.pitch = pitch;
        utterance.volume = volume;
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utterance.onstart = () => {
          if (tokenRef.current !== myToken) return;
          setStatus('speaking');
          setActiveMessageId(messageId);
          setActiveCharIndex(0);
          setBoundaryTick(0);
          setError(null);
        };

        utterance.onpause = () => {
          if (tokenRef.current !== myToken) return;
          setStatus('paused');
        };

        utterance.onresume = () => {
          if (tokenRef.current !== myToken) return;
          setStatus('speaking');
        };

        utterance.onboundary = (event) => {
          if (tokenRef.current !== myToken) return;
          setBoundaryTick((c) => c + 1);
          if (typeof event?.charIndex === 'number' && cleanToRawIndex.length > 0) {
            const clamped = Math.min(
              Math.max(0, event.charIndex),
              cleanToRawIndex.length - 1
            );
            setActiveCharIndex(cleanToRawIndex[clamped]);
          }
        };

        utterance.onend = () => {
          if (tokenRef.current !== myToken) return;
          detachUtterance(utterance);
          utteranceRef.current = null;
          setStatus('completed');
          setActiveMessageId(messageId);
          setActiveCharIndex(-1);
          setBoundaryTick(0);
        };

        utterance.onerror = (event) => {
          if (tokenRef.current !== myToken) return;
          detachUtterance(utterance);
          utteranceRef.current = null;
          setActiveCharIndex(-1);
          setBoundaryTick(0);

          const errCode = event?.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            return;
          }

          setStatus('idle');
          setActiveMessageId(null);
          setError('Audio playback could not complete in this browser.');
        };

        utteranceRef.current = utterance;
        setActiveMessageId(messageId);
        setStatus('speaking');
        setActiveCharIndex(-1);
        setBoundaryTick(0);
        setError(null);

        api.speak(utterance);
      } catch {
        utteranceRef.current = null;
        setStatus('idle');
        setActiveMessageId(null);
        setActiveCharIndex(-1);
        setError('Audio playback is unavailable right now.');
      }
    },
    [detachUtterance, lang, pitch, selectedVoice, speechRate, volume]
  );

  const play = useCallback(
    (text, messageId = 'default') => {
      if (
        messageId != null &&
        activeMessageIdRef.current === messageId &&
        statusRef.current === 'paused'
      ) {
        resume();
        return;
      }
      startUtterance(text, messageId);
    },
    [resume, startUtterance]
  );

  const replay = useCallback(
    (text, messageId = 'default') => {
      startUtterance(text, messageId);
    },
    [startUtterance]
  );

  // Stop speech cleanly on component unmount / navigation away
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSupported,
    voices,
    selectedVoice,
    currentUtterance: utteranceRef.current,
    status,
    isSpeaking: status === 'speaking',
    isPaused: status === 'paused',
    isCompleted: status === 'completed',
    activeMessageId,
    activeCharIndex,
    boundaryTick,
    speechRate,
    setSpeechRate,
    error,
    play,
    pause,
    resume,
    replay,
    stop,
  };
};

export default useSpeechSynthesis;

