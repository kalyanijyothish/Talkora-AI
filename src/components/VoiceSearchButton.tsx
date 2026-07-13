"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import {
  getSpeechRecognitionConstructor,
  isVoiceSearchSupported,
  type SpeechRecognitionLike,
} from "@/lib/speech";

export default function VoiceSearchButton({
  onResult,
  onError,
}: {
  onResult: (transcript: string) => void;
  onError?: (message: string) => void;
}) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(isVoiceSearchSupported());
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  function startListening() {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setSupported(false);
      onError?.("Voice search isn't supported in this browser. Try Chrome or Edge.");
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      onResult(transcript.trim());
    };

    recognition.onerror = () => {
      setListening(false);
      onError?.("Couldn't hear that. Check your microphone permission and try again.");
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={listening ? stopListening : startListening}
      aria-label={listening ? "Stop voice search" : "Search by voice"}
      title={listening ? "Stop voice search" : "Search by voice"}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 ${
        listening
          ? "bg-danger text-white animate-pulse"
          : "text-ink-soft hover:bg-paper hover:text-ink"
      }`}
    >
      {listening ? <MicOff size={21} /> : <Mic size={21} />}
    </button>
  );
}
