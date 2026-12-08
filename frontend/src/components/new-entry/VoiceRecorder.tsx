// frontend/src/components/new-entry/VoiceRecorder.tsx

import { useEffect, useRef, useState } from "react";

export type VoiceClip = { blob: Blob; seconds: number };
export const voiceTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const voiceFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300";

export function VoicePlayback({ clip }: { clip: VoiceClip }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const source = URL.createObjectURL(clip.blob);
    setUrl(source);
    setFailed(false);
    return () => URL.revokeObjectURL(source);
  }, [clip]);
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-sm font-semibold text-white">Voice recording · {voiceTime(clip.seconds)}</p>
      {url && <audio aria-label="Play voice recording" controls preload="metadata" src={url} onError={() => setFailed(true)} className={`w-full rounded-full ${voiceFocus}`} />}
      {failed && <p role="alert" className="text-sm text-rose-200">This browser couldn’t play the recording.</p>}
    </div>
  );
}

export default function VoiceRecorder({ clip, onClip, busy, onBusy }: {
  clip: VoiceClip | null;
  onClip: (clip: VoiceClip | null) => void;
  busy: boolean;
  onBusy: (busy: boolean) => void;
}) {
  const [phase, setPhase] = useState<"idle" | "permission" | "recording" | "finishing">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const generation = useRef(0);
  const started = useRef(0);
  const ended = useRef(0);
  const action = useRef<HTMLButtonElement>(null);

  function release() {
    generation.current++;
    const current = recorder.current;
    if (current) {
      current.onstop = current.onerror = current.ondataavailable = null;
      if (current.state !== "inactive") current.stop();
    }
    recorder.current = null;
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
  }

  useEffect(() => () => release(), []);
  useEffect(() => {
    if (phase !== "recording") return;
    const timer = window.setInterval(() => setSeconds(Math.floor((performance.now() - started.current) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [phase]);

  function reset() {
    release();
    setPhase("idle");
    onBusy(false);
  }

  async function start() {
    if (busy) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Recording needs a supported browser on a secure page (HTTPS). You can still type your entry.");
      return;
    }
    const attempt = ++generation.current;
    onBusy(true);
    setPhase("permission");
    setSeconds(0);
    ended.current = 0;
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation.current !== attempt) {
        input.getTracks().forEach(track => track.stop());
        return;
      }
      stream.current = input;
      const capture = new MediaRecorder(input);
      recorder.current = capture;
      const chunks: Blob[] = [];
      capture.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      capture.onerror = () => {
        reset();
        setError("The recording was interrupted. Try again or switch to Type.");
      };
      capture.onstop = () => {
        const blob = new Blob(chunks, { type: capture.mimeType || chunks[0]?.type });
        const duration = Math.round(((ended.current || performance.now()) - started.current) / 1000);
        reset();
        if (blob.size) onClip({ blob, seconds: duration });
        else setError("No audio was captured. Try recording again.");
        requestAnimationFrame(() => action.current?.focus());
      };
      capture.start();
      started.current = performance.now();
      setPhase("recording");
      action.current?.focus();
    } catch (reason) {
      if (generation.current !== attempt) return;
      reset();
      const name = reason instanceof DOMException ? reason.name : "";
      setError(name === "NotAllowedError" || name === "SecurityError"
        ? "Microphone access was blocked. Allow it in your browser’s site settings, open Echo outside the preview if needed, or switch to Type."
        : name === "NotFoundError"
          ? "No microphone was found. Connect one and try again, or switch to Type."
          : "Couldn’t start the microphone. Check that it’s available and try again, or switch to Type.");
    }
  }

  const recording = phase === "recording";
  const waiting = phase === "permission";
  return (
    <div className="p-4 sm:p-5">
      <div className="rounded-xl border border-indigo-400/20 bg-[radial-gradient(ellipse_at_top,#292450,transparent_75%)] px-4 py-7 text-center">
        {clip ? (
          <div className="mx-auto max-w-sm">
            <VoicePlayback clip={clip} />
            <button ref={action} type="button" onClick={() => { onClip(null); requestAnimationFrame(() => action.current?.focus()); }} className={`mt-2 min-h-11 rounded-lg px-3 text-sm font-medium text-rose-200 hover:bg-rose-400/10 ${voiceFocus}`}>Remove recording</button>
          </div>
        ) : (
          <>
            <div aria-hidden="true" className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-indigo-300/30 bg-indigo-400/15 text-indigo-200">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                {recording ? <path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4" /> : <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0014 0M12 17v5m-3 0h6" /></>}
              </svg>
            </div>
            <h2 role="status" className="text-xl font-semibold text-white" style={{ fontFamily: "Outfit, sans-serif" }}>
              {recording ? "Recording" : waiting ? "Waiting for microphone access" : phase === "finishing" ? "Preparing playback" : "Speak your mind"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-300">
              {recording ? <span className="tabular-nums" aria-label={`Elapsed time ${voiceTime(seconds)}`}>{voiceTime(seconds)}</span> : waiting ? "Respond to your browser’s microphone prompt to continue." : phase === "idle" ? "Start when you’re ready. Echo only asks for microphone access when you press record." : "Finishing your audio clip…"}
            </p>
            <button ref={action} type="button" disabled={phase === "finishing"} onClick={() => {
              if (waiting) reset();
              else if (recording && recorder.current?.state === "recording") {
                ended.current = performance.now();
                setPhase("finishing");
                recorder.current.stop();
                stream.current?.getTracks().forEach(track => track.stop());
              } else if (phase === "idle") void start();
            }} className={`mt-5 min-h-11 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60 ${recording ? "bg-rose-800 hover:bg-rose-700" : "bg-indigo-700 hover:bg-indigo-600"} ${voiceFocus}`}>
              {recording ? "Stop recording" : waiting ? "Cancel request" : phase === "finishing" ? "Finishing…" : "Start recording"}
            </button>
          </>
        )}
        {error && <p role="alert" className="mx-auto mt-4 max-w-sm rounded-lg bg-rose-950/70 p-3 text-sm text-rose-100">{error}</p>}
      </div>
      <p className="mt-3 text-sm text-slate-300">Audio stays in this session and isn’t uploaded or transcribed.</p>
    </div>
  );
}
