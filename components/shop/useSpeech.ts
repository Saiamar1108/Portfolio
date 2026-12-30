import { useCallback, useEffect, useRef, useState } from "react";

type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
const recogniser = () => {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** Listens for one sentence. `heard` gets it as it grows, `said` once it is whole. */
export function useSpeech(heard: (text: string) => void, said: (text: string) => void, failed: (why: string) => void) {
  const [can, setCan] = useState(false);
  const [listening, setListening] = useState(false);
  const mic = useRef<Recognition | null>(null);

  useEffect(() => {
    const ready = setTimeout(() => setCan(Boolean(recogniser())), 0);
    return () => {
      clearTimeout(ready);
      mic.current?.abort();
    };
  }, []);

  const toggle = useCallback(() => {
    if (listening) return mic.current?.stop();
    const Recogniser = recogniser();
    if (!Recogniser) return;
    const r = new Recogniser();
    mic.current = r;
    r.lang = "en-IN";
    r.interimResults = true;
    let text = "";
    r.onresult = (e) => {
      text = Array.from(e.results, (x) => x[0].transcript).join(" ");
      heard(text);
    };
    r.onerror = (e) => {
      if (e.error !== "aborted") failed(e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is off for this page. You can type the order instead." : "Nothing came through. Try again, or type it.");
    };
    r.onend = () => {
      setListening(false);
      if (text) said(text);
    };
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  }, [listening, heard, said, failed]);

  return { can, listening, toggle };
}
