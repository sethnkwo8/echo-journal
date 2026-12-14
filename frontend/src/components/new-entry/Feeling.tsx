"use client";

import { useState } from "react";
import { FeelingName } from "@/types/journal";
import { FEELING_COLORS, FEELING_GROUPS, formatFeelingLabel } from "@/lib/feelingColors";

export const MAX_FEELINGS = 3;

const GROUP_DESCRIPTIONS: Record<number, string> = {
  0: "Light, open, or energized",
  1: "Difficult feelings that need space",
  2: "Thoughtful, searching, or neutral",
};

interface FeelingPickerProps {
  values: FeelingName[];
  onChange: (feelings: FeelingName[]) => void;
}

export function FeelingPicker({ values, onChange }: FeelingPickerProps) {
  const selectedGroupIndex = FEELING_GROUPS.findIndex(
    (group) => values[0] && group.feelings.includes(values[0]),
  );
  const [activeGroup, setActiveGroup] = useState(selectedGroupIndex >= 0 ? selectedGroupIndex : 0);
  const group = FEELING_GROUPS[activeGroup];
  const maxSelected = values.length >= MAX_FEELINGS;

  function toggleFeeling(feeling: FeelingName) {
    if (values.includes(feeling)) {
      onChange(values.filter((item) => item !== feeling));
      return;
    }
    if (values.length >= MAX_FEELINGS) return;
    onChange([...values, feeling]);
  }

  return (
    <div
      className="overflow-hidden rounded-2xl"
      style={{ background: "var(--app-bg-alt)", border: "1px solid var(--app-border)" }}
    >
      <div className="p-3 sm:p-4" style={{ borderBottom: "1px solid var(--app-border)" }}>
        <div
          className="grid grid-cols-3 gap-1 rounded-xl p-1"
          style={{ background: "var(--app-bg)" }}
          role="tablist"
          aria-label="Feeling groups"
        >
          {FEELING_GROUPS.map((feelingGroup, index) => {
            const active = activeGroup === index;
            const groupSelection = values.find((feeling) => feelingGroup.feelings.includes(feeling));
            return (
              <button
                key={feelingGroup.label}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`feeling-panel-${index}`}
                onClick={() => setActiveGroup(index)}
                className="relative min-h-11 rounded-lg px-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 sm:text-sm"
                style={{
                  background: active ? "var(--app-surface)" : "transparent",
                  color: active ? "#FFFFFF" : "#94A3B8",
                  boxShadow: active ? "0 2px 10px rgba(0,0,0,0.22)" : "none",
                }}
              >
                {feelingGroup.label}
                {groupSelection && (
                  <span
                    className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full"
                    style={{
                      background: FEELING_COLORS[groupSelection],
                      boxShadow: `0 0 7px ${FEELING_COLORS[groupSelection]}`,
                    }}
                    aria-label="Contains a selected feeling"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div id={`feeling-panel-${activeGroup}`} role="tabpanel" className="p-3 sm:p-4">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">{group.label}</p>
            <p className="mt-0.5 text-xs" style={{ color: "#94A3B8" }}>
              {GROUP_DESCRIPTIONS[activeGroup]}
            </p>
          </div>
          <span
            className="shrink-0 text-xs font-medium"
            style={{ color: values.length === MAX_FEELINGS ? "#A5B4FC" : "#94A3B8" }}
          >
            {values.length}/{MAX_FEELINGS} selected
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {group.feelings.map((feeling) => {
            const color = FEELING_COLORS[feeling];
            const selected = values.includes(feeling);
            const disabled = maxSelected && !selected;

            return (
              <button
                key={feeling}
                type="button"
                onClick={() => toggleFeeling(feeling)}
                aria-pressed={selected}
                disabled={disabled}
                className="flex min-h-12 items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background: selected ? `${color}18` : "var(--app-surface)",
                  color: selected ? "#FFFFFF" : "#CBD5E1",
                  border: selected ? `1px solid ${color}75` : "1px solid transparent",
                  boxShadow: selected
                    ? `inset 0 0 0 1px ${color}12, 0 4px 18px ${color}12`
                    : "none",
                }}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `${color}18` }}
                  aria-hidden="true"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: color, boxShadow: `0 0 8px ${color}80` }}
                  />
                </span>
                <span className="truncate">{formatFeelingLabel(feeling)}</span>
                {selected && (
                  <svg
                    className="ml-auto shrink-0"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {values.length > 0 && (
        <div
          className="px-3 py-3 sm:px-4"
          style={{
            background: "rgba(99,102,241,0.05)",
            borderTop: "1px solid rgba(99,102,241,0.18)",
          }}
        >
          <div className="mb-2 flex min-h-8 items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-300">Selected feelings</span>
              <span className="rounded-full bg-indigo-400/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-indigo-300">
                {values.length}/{MAX_FEELINGS}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChange([])}
              className="min-h-8 rounded-lg px-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {values.map((feeling) => (
              <button
                key={feeling}
                type="button"
                onClick={() => onChange(values.filter((item) => item !== feeling))}
                aria-label={`Remove ${formatFeelingLabel(feeling)}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                style={{
                  color: FEELING_COLORS[feeling],
                  background: `${FEELING_COLORS[feeling]}18`,
                  border: `1px solid ${FEELING_COLORS[feeling]}38`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: FEELING_COLORS[feeling] }}
                  aria-hidden="true"
                />
                {formatFeelingLabel(feeling)}
                <span
                  className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/15 text-[11px] opacity-80"
                  aria-hidden="true"
                >
                  ×
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface FeelingProps {
  selected: FeelingName[];
  onChange: (next: FeelingName[]) => void;
}

export function Feeling({ selected, onChange }: FeelingProps) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="text-xs font-semibold text-white">How are you feeling?</p>
      </div>
      <FeelingPicker values={selected} onChange={onChange} />
    </div>
  );
}