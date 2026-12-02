// frontend/src/components/entry-detail/TopBar.tsx
"use client"

interface TopBarProps {
    onBack(): void;
    handleSave(): void;
    handleDelete(): void;
    saved: boolean;
    isSaving: boolean;
    canSave: boolean;
    deleteDisabled: boolean;
}

export function TopBar({ onBack, handleSave, handleDelete, saved, isSaving, canSave, deleteDisabled }: TopBarProps) {
    const saveMessage = isSaving ? "Saving..." : saved ? "Saved" : "Save";

    return (
        <header
            className="sticky top-0 z-30 px-5 py-4 flex items-center gap-3"
            style={{ background: "var(--app-nav-bg)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--app-border)" }}
        >
            <button
                type="button"
                onClick={onBack}
                aria-label="Back to journal"
                className="p-2 rounded-xl transition-colors hover:bg-[var(--app-surface)] shrink-0"
                style={{ color: "#94A3B8" }}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            <p className="flex-1 text-sm font-medium min-w-0 truncate" style={{ color: "var(--app-text-muted)" }}>
                Edit entry
            </p>
            <div className="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleteDisabled}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all hover:brightness-110 disabled:opacity-30"
                    style={{
                        background: "rgba(239, 68, 68, 0.14)",
                        color: "#FCA5A5",
                        border: "1px solid rgba(239, 68, 68, 0.45)",
                    }}
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="1.75" />
                        <path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                        <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    </svg>
                    Delete
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave || isSaving}
                    className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-30"
                    style={{
                        background: saved ? "rgba(16,185,129,0.2)" : "linear-gradient(135deg, #6366F1, #8B5CF6)",
                        color: saved ? "#10B981" : "white",
                        border: saved ? "1px solid rgba(16,185,129,0.3)" : "none",
                        boxShadow: saved ? "none" : "0 4px 12px rgba(99,102,241,0.3)",
                    }}
                >
                    {saveMessage}
                </button>
            </div>
        </header>
    );
}