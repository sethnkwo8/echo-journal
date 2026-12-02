// frontend/src/components/journal/EntryCard.tsx
"use client"

import { JournalEntry } from "@/types/journal";
import { formatJournalEntryDate } from "@/utils/formatJournalEntryDate";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDeleteJournalEntry } from "@/mutations/journals/useDeleteJournalEntry";
import { ErrorMessage } from "../new-entry/ErrorMessage";
import { FEELING_COLORS, formatFeelingLabel } from "@/lib/feelingColors";

interface EntryCardProps {
    entry: JournalEntry;
}

export function EntryCard({entry}: EntryCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const router = useRouter();
    const deleteMutation = useDeleteJournalEntry(entry.id);
    const menuRef = useRef<HTMLDivElement>(null);

    const feelings = entry.feeling ?? [];
    const tags = entry.tags ?? [];

    function closeMenu() {
        if (deleteMutation.isError) deleteMutation.reset();
        setMenuOpen(false);
      }
      useEffect(() => {
        if (!menuOpen) return;
        function handlePointerDown(event: PointerEvent) {
          const el = menuRef.current;
          const target = event.target;
          if (!el || !(target instanceof Node)) return;
          if (el.contains(target)) return;
          closeMenu();
        }
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
      }, [menuOpen, deleteMutation.isError]);

    function handleDelete() {
        const ok = window.confirm("Delete this entry? This can't be undone.");
        if (!ok) return;

        if (deleteMutation.isError) deleteMutation.reset();

        deleteMutation.mutate(undefined, {
            onSuccess: () => setMenuOpen(false),
        });
    }

    return (
        <div className="space-y-2">
            <div
                className="rounded-2xl p-5 cursor-pointer group transition-all duration-200 hover:scale-[1.01] animate-fade-in-up"
                style={{
                    background: "var(--app-surface)",
                    border: "1px solid var(--app-border)",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                }}
                onClick={() => {
                    if (menuOpen) {
                        closeMenu();
                        return;
                    }
                    router.push(`/journal/${entry.id}`);
                }}
                >
                <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="text-base font-semibold text-white leading-snug flex-1 group-hover:text-indigo-300 transition-colors">
                    {entry.title}
                    </h3>
                    <div ref={menuRef} className="relative flex-shrink-0">
                        <button
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ color: "var(--app-text-muted)" }}
                            onClick={(e) => { 
                                e.stopPropagation(); 
                                if (menuOpen && deleteMutation.isError) deleteMutation.reset(); 
                                setMenuOpen(!menuOpen); 
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
                            </svg>
                        </button>
                        {menuOpen && (
                            <div
                                className="absolute right-0 top-8 z-10 rounded-xl overflow-hidden shadow-2xl"
                                style={{ background: "var(--app-surface-high)", border: "1px solid var(--app-border)", minWidth: 140 }}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    if (menuOpen) closeMenu();
                                    else setMenuOpen(true);
                                }}
                            >
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation(); 
                                        setMenuOpen(false);
                                        router.push(`/journal/${entry.id}`);
                                    }}
                                    className="w-full px-4 py-2.5 text-sm text-left text-white hover:bg-[var(--app-border)] transition-colors flex items-center gap-2">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                                    Edit
                                </button>
                                <button 
                                    disabled={deleteMutation.isPending}
                                    onClick={(e) => {
                                        e.stopPropagation(); 
                                        handleDelete();
                                    }}
                                    className="w-full px-4 py-2.5 text-sm text-left hover:bg-[var(--app-border)] transition-colors flex items-center gap-2 disabled:opacity-50" style={{ color: "#EF4444" }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="1.5" /><path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                                    {deleteMutation.isPending ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <p className="text-sm leading-relaxed mb-4 line-clamp-2" style={{ color: "#94A3B8" }}>
                    {entry.content.replace(/\s+/g, " ").trim()}
                </p>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
                        {feelings.map((feeling) => {
                            const color = FEELING_COLORS[feeling] ?? "#94A3B8";
                            return (
                            <span
                                key={feeling}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium"
                                style={{
                                background: `${color}18`,
                                color,
                                border: `1px solid ${color}35`,
                                }}
                            >
                                <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ background: color }}
                                aria-hidden
                                />
                                {formatFeelingLabel(feeling)}
                            </span>
                            );
                        })}
                        {tags.map((tag) => (
                            <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium"
                            style={{
                                background: "rgba(99,102,241,0.12)",
                                color: "#818CF8",
                                border: "1px solid rgba(99,102,241,0.2)",
                            }}
                            >
                            #{tag}
                            </span>
                        ))}
                    </div>
                    <span className="text-xs flex-shrink-0" style={{ color: "var(--app-text-muted)" }}>
                        {formatJournalEntryDate(entry.created_at)}
                    </span>
                </div>
            </div>

            {deleteMutation.isError && (
                <div
                    role="alert"
                    onClick={(e) => e.stopPropagation()}
                >
                    <ErrorMessage
                    message={
                        deleteMutation.error?.message ??
                        "Couldn't delete this entry. Open the menu and try again."
                    }
                    />
                </div>
            )}
        </div>
    );
}