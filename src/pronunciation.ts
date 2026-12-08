import { useEffect, useRef, useState } from 'react';

const SETTING = 'screenwise-pronunciation-v1';

export function usePronunciation() {
  const supported = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(SETTING) !== 'off'; } catch { return true; }
  });
  const [error, setError] = useState('');
  const active = useRef<SpeechSynthesisUtterance | null>(null);

  function stop() {
    active.current = null;
    if (supported) window.speechSynthesis.cancel();
    setError('');
  }

  function speak(text: string) {
    if (!supported) return;
    stop();
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const language = (voice: SpeechSynthesisVoice) => voice.lang.replaceAll('_', '-').toLowerCase();
      const voice = voices.find(v => /^(zh-cn|zh-hans|cmn)(-|$)/.test(language(v)))
        ?? voices.find(v => /^(zh-tw|zh-hant)(-|$)/.test(language(v)));
      utterance.lang = voice?.lang ?? 'zh-CN';
      if (voice) utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.onerror = () => {
        if (active.current === utterance) {
          setError('Could not play Chinese pronunciation. Try Listen again, or check that your device has a Mandarin voice available.');
          active.current = null;
        }
      };
      utterance.onend = () => { if (active.current === utterance) active.current = null; };
      active.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      setError('Pronunciation is unavailable in this browser.');
    }
  }

  function toggle(value: boolean) {
    setEnabled(value);
    if (!value) stop();
    try { localStorage.setItem(SETTING, value ? 'on' : 'off'); } catch { /* Keep the session preference. */ }
  }

  useEffect(() => () => {
    active.current = null;
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  return { supported, enabled, toggle, speak, stop, error };
}
