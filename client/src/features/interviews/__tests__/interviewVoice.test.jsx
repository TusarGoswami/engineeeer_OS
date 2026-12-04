import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
  renderHook,
  act,
} from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from '../../../components/index.js';
import InterviewSessionPage from '../InterviewSessionPage.jsx';
import { InterviewDogPlayer } from '../components/InterviewDogPlayer.jsx';
import {
  useSpeechSynthesis,
  buildSpeechPayload,
  splitSentencesWithRanges,
  selectPreferredEnglishVoice,
} from '../../../hooks/useSpeechSynthesis.js';
import { aiService } from '../../../services/ai.service.js';

vi.mock('../../../services/ai.service.js', () => ({
  aiService: {
    getInterview: vi.fn(),
    getInterviewById: vi.fn(),
    getSession: vi.fn(),
    submitTurn: vi.fn(),
    finishInterview: vi.fn(),
  },
}));

vi.mock('../../../utils/queryInvalidation.js', () => ({
  invalidateProgressQueries: vi.fn(),
}));

class MockSpeechSynthesisUtterance {
  constructor(text = '') {
    this.text = text;
    this.lang = '';
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.voice = null;
    this.onstart = null;
    this.onpause = null;
    this.onresume = null;
    this.onboundary = null;
    this.onend = null;
    this.onerror = null;
  }
}

const createSpeechSynthesisMock = (initialVoices = []) => {
  let voices = [...initialVoices];
  const listeners = new Map();
  const utterances = [];
  let speaking = false;
  let paused = false;

  return {
    get speaking() {
      return speaking;
    },
    get paused() {
      return paused;
    },
    getVoices: vi.fn(() => voices),
    speak: vi.fn((utterance) => {
      utterances.push(utterance);
      speaking = true;
      paused = false;
      utterance.onstart?.({ utterance });
    }),
    pause: vi.fn(() => {
      if (!speaking) return;
      paused = true;
      const latest = utterances[utterances.length - 1];
      latest?.onpause?.({ utterance: latest });
    }),
    resume: vi.fn(() => {
      if (!speaking) return;
      paused = false;
      const latest = utterances[utterances.length - 1];
      latest?.onresume?.({ utterance: latest });
    }),
    cancel: vi.fn(() => {
      speaking = false;
      paused = false;
    }),
    addEventListener: vi.fn((event, cb) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(cb);
    }),
    removeEventListener: vi.fn((event, cb) => {
      listeners.get(event)?.delete(cb);
    }),
    __emitVoicesChanged: (nextVoices) => {
      voices = [...nextVoices];
      listeners.get('voiceschanged')?.forEach((cb) => cb());
    },
    __emitBoundary: (charIndex, index = utterances.length - 1) => {
      utterances[index]?.onboundary?.({ charIndex });
    },
    __emitEnd: (index = utterances.length - 1) => {
      speaking = false;
      paused = false;
      utterances[index]?.onend?.({ utterance: utterances[index] });
    },
    __emitError: (errorCode = 'synthesis-failed', index = utterances.length - 1) => {
      speaking = false;
      paused = false;
      utterances[index]?.onerror?.({ error: errorCode });
    },
    __utterances: utterances,
  };
};

const renderSession = ({ strictMode = false, sessionId = 'sess-1' } = {}) => {
  const tree = (
    <ToastProvider>
      <MemoryRouter initialEntries={[`/interviews/${sessionId}`]}>
        <Routes>
          <Route path="/interviews/:id" element={<InterviewSessionPage />} />
          <Route path="/interviews" element={<div>Interview Hub</div>} />
        </Routes>
      </MemoryRouter>
    </ToastProvider>
  );

  return render(strictMode ? <React.StrictMode>{tree}</React.StrictMode> : tree);
};

describe('Web Speech Helpers & useSpeechSynthesis Hook', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = window.SpeechSynthesisUtterance;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (originalSpeechSynthesis === undefined) {
      delete window.speechSynthesis;
    } else {
      window.speechSynthesis = originalSpeechSynthesis;
    }
    if (originalUtterance === undefined) {
      delete window.SpeechSynthesisUtterance;
    } else {
      window.SpeechSynthesisUtterance = originalUtterance;
    }
  });

  it('strips markdown symbols while preserving character index mapping back to raw text', () => {
    const raw = 'Explain **binary** search in [docs](https://example.com) cleanly.';
    const { cleanText, cleanToRawIndex } = buildSpeechPayload(raw);

    expect(cleanText).toBe('Explain binary search in docs cleanly.');
    const docsIdx = cleanText.indexOf('docs');
    expect(raw[cleanToRawIndex[docsIdx]]).toBe('d');
  });

  it('splits multi-sentence interviewer prompts with exact bounds', () => {
    const text = 'First question here. Second follow-up? Final thought!';
    const segments = splitSentencesWithRanges(text);

    expect(segments.length).toBe(3);
    expect(segments.map((s) => text.slice(s.start, s.end)).join('')).toBe(text);
  });

  it('prefers calm natural English voices over robotic/non-English alternatives', () => {
    const robot = { name: 'eSpeak Zarvox', lang: 'en-US', default: true };
    const french = { name: 'Google français', lang: 'fr-FR', localService: true };
    const natural = {
      name: 'Microsoft Aria Online (Natural) - English (United States)',
      lang: 'en-US',
    };
    const generic = { name: 'English UK', lang: 'en-GB', localService: true };

    expect(selectPreferredEnglishVoice([french, robot, generic, natural])).toBe(natural);
    expect(selectPreferredEnglishVoice([french])).toBeNull();
  });

  it('handles unsupported browser safely when speechSynthesis is missing', () => {
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;

    const { result } = renderHook(() => useSpeechSynthesis());
    expect(result.current.isSupported).toBe(false);
    expect(result.current.status).toBe('idle');

    act(() => {
      result.current.play('Hello candidate', 'msg-0');
    });
    expect(result.current.status).toBe('idle');
  });

  it('loads voices asynchronously via voiceschanged and configures calm utterance properties', () => {
    const synth = createSpeechSynthesisMock([]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    const { result, unmount } = renderHook(() => useSpeechSynthesis());
    expect(result.current.isSupported).toBe(true);
    expect(result.current.selectedVoice).toBeNull();

    const ariaVoice = { name: 'Microsoft Aria Online (Natural)', lang: 'en-US' };
    act(() => {
      synth.__emitVoicesChanged([ariaVoice]);
    });
    expect(result.current.selectedVoice).toBe(ariaVoice);

    act(() => {
      result.current.play('First question. Follow up question.', 'msg-1');
    });

    expect(synth.speak).toHaveBeenCalledTimes(1);
    const utt = synth.__utterances[0];
    expect(utt.rate).toBe(0.95);
    expect(utt.pitch).toBe(1.0);
    expect(utt.volume).toBe(1.0);
    expect(utt.lang).toBe('en-US');
    expect(utt.voice).toBe(ariaVoice);
    expect(result.current.status).toBe('speaking');

    act(() => {
      result.current.pause();
    });
    expect(synth.pause).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('paused');

    act(() => {
      result.current.resume();
    });
    expect(synth.resume).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('speaking');

    act(() => {
      synth.__emitEnd(0);
    });
    expect(result.current.status).toBe('completed');

    act(() => {
      result.current.replay('First question. Follow up question.', 'msg-1');
    });
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('speaking');

    // Late error on superseded utterance #0 is ignored because token incremented on replay
    act(() => {
      synth.__emitError('synthesis-failed', 0);
    });
    expect(result.current.status).toBe('speaking');

    unmount();
    expect(synth.cancel).toHaveBeenCalled();
  });
});

describe('InterviewSessionPage Voice Integration', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = window.SpeechSynthesisUtterance;
  const originalSpeechRecognition = window.SpeechRecognition;
  const originalScrollIntoView = Element.prototype.scrollIntoView;

  const baseSession = {
    _id: 'sess-1',
    track: 'Software Engineering',
    difficulty: 'Intermediate',
    status: 'in_progress',
    turns: [
      {
        _id: 't1',
        interviewerPrompt:
          'Welcome to the interview. Explain how consistent hashing distributes load cleanly.',
        candidateResponse: '',
      },
    ],
  };

  const mockSessionFetch = (data) => {
    aiService.getInterview.mockResolvedValue(data);
    aiService.getInterviewById.mockResolvedValue(data);
    aiService.getSession.mockResolvedValue(data);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    mockSessionFetch(baseSession);
  });

  afterEach(() => {
    Element.prototype.scrollIntoView = originalScrollIntoView;
    if (originalSpeechSynthesis === undefined) {
      delete window.speechSynthesis;
    } else {
      window.speechSynthesis = originalSpeechSynthesis;
    }
    if (originalUtterance === undefined) {
      delete window.SpeechSynthesisUtterance;
    } else {
      window.SpeechSynthesisUtterance = originalUtterance;
    }
    if (originalSpeechRecognition === undefined) {
      delete window.SpeechRecognition;
    } else {
      window.SpeechRecognition = originalSpeechRecognition;
    }
  });

  it('degrades gracefully when Web Speech API is unavailable while keeping text chat intact', async () => {
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;

    renderSession();

    expect(
      await screen.findByText(/Explain how consistent hashing distributes load cleanly/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Voice Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Voice unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Read Latest Prompt/i })).toBeDisabled();
  });

  it('auto-reads newly arrived interviewer prompt once even under React StrictMode and supports controls & highlighting', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    renderSession({ strictMode: true });

    expect(
      await screen.findByText(/Welcome to the interview/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    const controls = screen.getByTestId('audio-controls-prompt-t1');
    expect(controls).toHaveAttribute('data-playback-status', 'speaking');
    expect(within(controls).getByTestId('speaking-waveform')).toBeInTheDocument();
    expect(screen.getByText('Interviewer Audio Synthesis...')).toBeInTheDocument();

    // Sentence boundary highlighting follows emitted charIndex on the active card
    act(() => {
      synth.__emitBoundary(30, 0);
    });
    const highlighted = document.querySelector('[data-spoken-sentence="true"]');
    expect(highlighted).not.toBeNull();
    expect(highlighted.textContent).toMatch(/consistent hashing/i);

    // Pause -> Resume -> Replay -> Stop
    fireEvent.click(within(controls).getByRole('button', { name: /Pause interviewer speech/i }));
    expect(controls).toHaveAttribute('data-playback-status', 'paused');
    expect(within(controls).queryByTestId('speaking-waveform')).toBeNull();
    expect(screen.getByText('Interviewer Audio Paused')).toBeInTheDocument();

    fireEvent.click(within(controls).getByRole('button', { name: /Resume interviewer speech/i }));
    expect(controls).toHaveAttribute('data-playback-status', 'speaking');

    fireEvent.click(within(controls).getByRole('button', { name: /Replay interviewer question/i }));
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect(synth.cancel).toHaveBeenCalled();

    fireEvent.click(within(controls).getByRole('button', { name: /Stop interviewer speech/i }));
    expect(controls).toHaveAttribute('data-playback-status', 'idle');
  });

  it('allows switching playback between two interviewer messages and cancels previous utterance', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    mockSessionFetch({
      ...baseSession,
      turns: [
        {
          _id: 't1',
          interviewerPrompt: 'First question about caching.',
          candidateResponse: 'LRU evicts least recently used keys.',
        },
        {
          _id: 't2',
          interviewerPrompt: 'Second question about sharding.',
          candidateResponse: '',
        },
      ],
    });

    renderSession();

    expect(await screen.findByText(/Second question about sharding/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    const firstControls = screen.getByTestId('audio-controls-prompt-t1');
    const secondControls = screen.getByTestId('audio-controls-prompt-t2');
    expect(secondControls).toHaveAttribute('data-playback-status', 'speaking');
    expect(firstControls).toHaveAttribute('data-playback-status', 'idle');

    const cancelsBefore = synth.cancel.mock.calls.length;
    fireEvent.click(within(firstControls).getByRole('button', { name: /^Play interviewer question$/i }));

    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBefore);
    expect(firstControls).toHaveAttribute('data-playback-status', 'speaking');
    expect(secondControls).toHaveAttribute('data-playback-status', 'idle');
  });

  it('toggling Auto-read off does not interrupt active speech and suppresses next auto-read while keeping Play active', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    aiService.submitTurn.mockResolvedValue({
      ...baseSession,
      turns: [
        {
          _id: 't1',
          interviewerPrompt: baseSession.turns[0].interviewerPrompt,
          candidateResponse: 'Candidate answer using hash ring.',
        },
        {
          _id: 't2',
          interviewerPrompt: 'Follow-up on virtual nodes.',
          candidateResponse: '',
        },
      ],
    });

    renderSession();

    await waitFor(() => {
      expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    const autoReadSwitch = screen.getByRole('switch', {
      name: /Auto-read interviewer questions/i,
    });
    expect(autoReadSwitch).toHaveAttribute('aria-checked', 'true');

    const cancelsBeforeToggle = synth.cancel.mock.calls.length;
    fireEvent.click(autoReadSwitch);

    expect(autoReadSwitch).toHaveAttribute('aria-checked', 'false');
    // Toggling Auto-read Off must NOT cut off ongoing audio
    expect(synth.cancel.mock.calls.length).toBe(cancelsBeforeToggle);
    expect(screen.getByTestId('audio-controls-prompt-t1')).toHaveAttribute(
      'data-playback-status',
      'speaking'
    );

    // Submitting a candidate response cancels active playback and does not auto-speak t2 when Auto-read is Off
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Candidate answer using hash ring.' } });
    fireEvent.submit(input.closest('form'));

    expect(await screen.findByText(/Follow-up on virtual nodes/i)).toBeInTheDocument();
    // Wait a tick to ensure auto-read timer would have fired if enabled
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });

    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBeforeToggle);
    expect(synth.speak).toHaveBeenCalledTimes(1);

    // Manual Play still reads t2
    const secondControls = screen.getByTestId('audio-controls-prompt-t2');
    fireEvent.click(within(secondControls).getByRole('button', { name: /^Play interviewer question$/i }));
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect(secondControls).toHaveAttribute('data-playback-status', 'speaking');
  });

  it('stops interviewer speech when starting microphone dictation, finishing interview, or unmounting', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    const mockRecInstance = {
      continuous: false,
      interimResults: false,
      lang: '',
      start: vi.fn(),
      stop: vi.fn(),
    };
    window.SpeechRecognition = vi.fn(() => mockRecInstance);

    aiService.finishInterview.mockResolvedValue({
      ...baseSession,
      status: 'completed',
      evaluation: {
        overallScore: 84,
        summary: 'Strong systems grasp.',
        strengths: ['Consistent hashing'],
        improvements: ['Failure recovery'],
      },
    });

    const { unmount } = renderSession();

    await waitFor(() => {
      expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    const cancelsBeforeMic = synth.cancel.mock.calls.length;
    const micButton = screen.getByRole('button', { name: /^Mic$/i });
    fireEvent.click(micButton);
    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBeforeMic);

    // Replay again so we can test Finish cancellation
    fireEvent.click(screen.getByRole('button', { name: /Read Latest Prompt/i }));
    expect(synth.speak).toHaveBeenCalledTimes(2);

    const cancelsBeforeFinish = synth.cancel.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /Finish & Evaluate/i }));
    const dialog = await screen.findByRole('dialog');
    const confirmBtn = within(dialog).getByRole('button', {
      name: /Finish|Conclude|Evaluate|Confirm/i,
    });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(aiService.finishInterview).toHaveBeenCalledWith('sess-1');
    });
    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBeforeFinish);

    const cancelsBeforeUnmount = synth.cancel.mock.calls.length;
    unmount();
    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBeforeUnmount);
  });

  it('supports flat role/message interviewer turns cleanly', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    mockSessionFetch({
      ...baseSession,
      turns: [
        {
          _id: 'm1',
          role: 'interviewer',
          message: 'Walk me through database replication lag.',
        },
        {
          _id: 'm2',
          role: 'candidate',
          message: 'Replica lag occurs when async WAL replay falls behind.',
        },
      ],
    });

    renderSession();

    expect(
      await screen.findByText(/Walk me through database replication lag/i)
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    const flatControls = screen.getByTestId('audio-controls-msg-m1');
    expect(flatControls).toHaveAttribute('data-playback-status', 'speaking');
  });
});

describe('InterviewDogPlayer Speech-Only GIF Playback', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = window.SpeechSynthesisUtterance;
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  const originalMatchMedia = window.matchMedia;

  const baseSession = {
    _id: 'sess-dog-gif',
    targetRole: 'Backend Engineer',
    mode: 'technical',
    status: 'in_progress',
    turns: [
      {
        _id: 't1',
        interviewerPrompt: 'Welcome to EngineerOS. Tell me about consistent hashing.',
        candidateResponse: '',
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    Element.prototype.scrollIntoView = originalScrollIntoView;
    window.matchMedia = originalMatchMedia;
    if (originalSpeechSynthesis === undefined) {
      delete window.speechSynthesis;
    } else {
      window.speechSynthesis = originalSpeechSynthesis;
    }
    if (originalUtterance === undefined) {
      delete window.SpeechSynthesisUtterance;
    } else {
      window.SpeechSynthesisUtterance = originalUtterance;
    }
  });

  it('plays the animated dog sequence strictly while isSpeaking is true and stays resting otherwise', () => {
    const { rerender } = render(<InterviewDogPlayer isSpeaking={false} />);

    const player = screen.getByTestId('interview-dog-player');
    const imgIdle = screen.getByTestId('interview-dog-gif');
    expect(player).toHaveAttribute('data-playing', 'false');
    expect(imgIdle.getAttribute('src')).toContain('interview-dog-idle');

    rerender(<InterviewDogPlayer isSpeaking={true} />);
    const imgSpeaking = screen.getByTestId('interview-dog-gif');
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'true');
    expect(imgSpeaking.getAttribute('src')).toContain('interview-dog-speaking');

    rerender(<InterviewDogPlayer isSpeaking={false} />);
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('interview-dog-gif').getAttribute('src')).toContain(
      'interview-dog-idle'
    );

    // Reduced-motion browsers remain on the calm static resting frame even when speaking
    window.matchMedia = vi.fn(() => ({ matches: true }));
    rerender(<InterviewDogPlayer isSpeaking={true} />);
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'false');
  });

  it('synchronizes dog GIF playback inside InterviewSessionPage exclusively with active TTS speech', async () => {
    const synth = createSpeechSynthesisMock([
      { name: 'Google US English', lang: 'en-US' },
    ]);
    window.speechSynthesis = synth;
    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

    aiService.getInterview.mockResolvedValue(baseSession);

    renderSession({ sessionId: 'sess-dog-gif' });

    expect(
      await screen.findByText(/Tell me about consistent hashing/i)
    ).toBeInTheDocument();

    // Auto-read activates speech -> dog GIF plays
    await waitFor(() => {
      expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'true');
    });
    expect(screen.getByTestId('interviewer-playback-badge')).toHaveTextContent('Speaking');
    expect(screen.getByTestId('interview-dog-gif').getAttribute('src')).toContain(
      'interview-dog-speaking'
    );

    // Pausing stops GIF playback immediately to resting frame
    const controls = screen.getByTestId('audio-controls-prompt-t1');
    fireEvent.click(within(controls).getByRole('button', { name: /Pause interviewer speech/i }));
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('interviewer-playback-badge')).toHaveTextContent('Paused');
    expect(screen.getByTestId('interview-dog-gif').getAttribute('src')).toContain(
      'interview-dog-idle'
    );

    // Resuming restarts GIF playback
    fireEvent.click(within(controls).getByRole('button', { name: /Resume interviewer speech/i }));
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'true');
    expect(screen.getByTestId('interviewer-playback-badge')).toHaveTextContent('Speaking');

    // Utterance completion stops GIF playback automatically
    act(() => {
      synth.__emitEnd(0);
    });
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('interviewer-playback-badge')).toHaveTextContent('Standby');

    // Stopping mid-replay stops GIF playback cleanly
    fireEvent.click(within(controls).getByRole('button', { name: /Replay interviewer question/i }));
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'true');

    fireEvent.click(within(controls).getByRole('button', { name: /Stop interviewer speech/i }));
    expect(screen.getByTestId('interview-dog-player')).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('interview-dog-gif').getAttribute('src')).toContain(
      'interview-dog-idle'
    );
  });
});

