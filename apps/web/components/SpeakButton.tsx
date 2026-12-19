'use client';

import { useEffect, useState } from 'react';

export function SpeakButton({ text, label = 'Listen' }: { text: string; label?: string }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported) return null;

  function toggleSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  return (
    <button
      type="button"
      onClick={toggleSpeech}
      className={`inline-flex min-h-[38px] items-center gap-2 rounded-[6px] border px-3.5 text-xs font-medium transition ${
        speaking
          ? 'border-[#F5A000] bg-[#F5A000] text-[#111111]'
          : 'border-[#e5e7eb] bg-white text-[#111111] hover:border-[#111111]'
      }`}
    >
      <span aria-hidden="true">{speaking ? '⏹' : '🔊'}</span>
      <span>{speaking ? 'Stop voice' : label}</span>
    </button>
  );
}
