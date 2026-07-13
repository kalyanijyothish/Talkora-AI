"use client";

import { useState } from "react";
import { Mic, Square, X, Loader2, PhoneOff, ChevronDown } from "lucide-react";
import { useAudioRecorder } from "@/lib/audioRecorder";
import type { Contact, CallStatus } from "@/types/contact";

function formatSeconds(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CallRemarkModal({
  contact,
  busy,
  onSave,
  onSkip,
}: {
  contact: Contact;
  busy: boolean;
  onSave: (status: CallStatus, remark: string, source: "typed" | "voice") => void;
  onSkip: () => void;
}) {
  const [status, setStatus] = useState<CallStatus>("follow_up");
  const [text, setText] = useState("");
  const [source, setSource] = useState<"typed" | "voice">("typed");
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorder = useAudioRecorder();

  async function handleMicClick() {
    setError(null);
    if (recorder.status === "recording") {
      try {
        const blob = await recorder.stop();
        setTranscribing(true);
        const form = new FormData();
        form.append("audio", blob, "remark.webm");
        const res = await fetch("/api/transcribe", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Couldn't transcribe that recording.");
          return;
        }
        setText((prev) => (prev.trim() ? `${prev.trim()} ${data.text}` : data.text));
        setSource("voice");
      } catch {
        setError("Something went wrong reaching the transcription service.");
      } finally {
        setTranscribing(false);
      }
      return;
    }

    try {
      await recorder.start();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't access the microphone.");
    }
  }

  function handleTextChange(value: string) {
    setText(value);
    setSource("typed");
  }

  function handleSave() {
    if (status === "follow_up") {
      const trimmed = text.trim();
      if (!trimmed) return;
      onSave("follow_up", trimmed, source);
    } else {
      onSave(status, "", source);
    }
  }

  const recording = recorder.status === "recording";
  const canSave =
    status === "follow_up"
      ? !busy && !!text.trim() && !recording && !transcribing
      : !busy;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 animate-fade-in">
      <div className="w-full max-w-md animate-rise-in rounded-card bg-card p-6 shadow-modal">
        <div className="mb-1 flex items-center gap-2 text-ink-soft">
          <PhoneOff size={15} />
          <p className="text-xs font-semibold uppercase tracking-wide">Call ended</p>
        </div>
        <div className="mb-5 flex items-start justify-between">
          <h2 className="font-display text-xl text-ink">
            How did the call with {contact.name} go?
          </h2>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors active:scale-95 hover:bg-paper"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Outcome
            </span>
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CallStatus)}
                className="w-full appearance-none rounded-lg border border-line bg-paper/60 px-3 py-3 pr-10 text-sm font-medium text-ink outline-none transition-colors focus:border-call focus:bg-white"
              >
                <option value="follow_up">Follow Up</option>
                <option value="active">Active</option>
                <option value="no_response">No Response</option>
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
              />
            </div>
          </label>

          {status === "follow_up" && (
            <div className="animate-fade-in space-y-3">
              <div className="relative">
                <textarea
                  value={text}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Type a quick note, or tap the mic to dictate one — any language works…"
                  rows={4}
                  disabled={transcribing}
                  autoFocus
                  className="w-full rounded-lg border border-line bg-paper/60 px-3 py-2 pr-14 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/50 focus:border-call focus:bg-white disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={handleMicClick}
                  disabled={transcribing}
                  aria-label={recording ? "Stop recording" : "Record a voice remark"}
                  title={recording ? "Stop recording" : "Record a voice remark"}
                  className={`absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full transition-colors active:scale-95 ${
                    recording
                      ? "bg-danger text-white animate-pulse"
                      : "bg-whats/10 text-whats hover:bg-whats hover:text-white"
                  }`}
                >
                  {transcribing ? (
                    <Loader2 size={22} className="animate-spin" />
                  ) : recording ? (
                    <Square size={19} />
                  ) : (
                    <Mic size={22} />
                  )}
                </button>
              </div>

              {recording && (
                <p className="text-xs font-medium text-danger">
                  Recording… {formatSeconds(recorder.seconds)} · tap the square to stop
                </p>
              )}
              {transcribing && (
                <p className="text-xs font-medium text-ink-soft">
                  Transcribing &amp; translating to English…
                </p>
              )}
              {error && <p className="text-xs text-danger">{error}</p>}
            </div>
          )}

          {status === "no_response" && (
            <p className="animate-fade-in text-sm text-ink-soft">
              No answer — this will be logged with today&apos;s date so you know you tried.
            </p>
          )}

          {status === "active" && (
            <p className="animate-fade-in text-sm text-ink-soft">
              Good call, nothing to flag — this will be logged as Active. No remarks needed.
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="rounded-full px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper active:scale-95 transition-transform"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            {busy
              ? "Saving…"
              : status === "no_response"
              ? "Log no response"
              : status === "active"
              ? "Log as active"
              : "Save remark"}
          </button>
        </div>
      </div>
    </div>
  );
}
