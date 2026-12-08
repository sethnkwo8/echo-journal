// frontend/src/components/new-entry/EntryMode.tsx
import { voiceFocus } from "./VoiceRecorder";
import { JournalEntryToggle } from "@/types/journal";

interface EntryModeProps {
    mode: JournalEntryToggle;
    setMode(value: JournalEntryToggle): void;
    busy: boolean;
}

export function EntryMode({mode, setMode, busy}: EntryModeProps) {
    return (
        <div role="group" aria-label="Entry mode" className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg-alt)] p-1.5">
          {(["record", "type"] as const).map(option => (
            <button key={option} type="button" aria-pressed={mode === option} disabled={option === "type" && busy} onClick={() => setMode(option)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold disabled:opacity-50 ${voiceFocus} ${mode === option ? "bg-indigo-400/20 text-indigo-100" : "text-slate-300 hover:bg-[var(--app-surface)]"}`}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                {option === "record" ? <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0014 0M12 17v5" /></> : <><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M6 10h1m4 0h1m4 0h1M8 14h8" /></>}
              </svg>
              {option === "record" ? "Record" : "Type"}
            </button>
          ))}
        </div>
    )
}