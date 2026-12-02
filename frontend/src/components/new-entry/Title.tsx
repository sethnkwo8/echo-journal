// frontend/src/components/new-entry/Title.tsx
"use client"

interface TitleProps {
    title: string;
    onChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void;
    subtitle?: string;
}

function defaultSubtitle(): string {
    const now = new Date();
    return `${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · ${now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export function Title({ title, onChange, subtitle }: TitleProps) {
    return (
        <div>
            <input
                value={title}
                name="title"
                onChange={onChange}
                placeholder="Entry title..."
                className="w-full bg-transparent text-xl font-bold text-white placeholder-[var(--app-border)] focus:outline-none"
                style={{ fontFamily: "Outfit, sans-serif" }}
            />
            <p className="text-xs mt-1" style={{ color: "var(--app-text-muted)" }}>
                {subtitle ?? defaultSubtitle()}
            </p>
        </div>
    );
}