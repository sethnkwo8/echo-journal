// frontend/src/components/entry-detail/EntryDetailContent.tsx
"use client"

import { FeelingName, JournalEntry } from "@/types/journal"
import { formatJournalEntryDate } from "@/utils/formatJournalEntryDate";
import { TopBar } from "./TopBar";
import { useEffect, useState } from "react";
import { useUpdateJournalEntry } from "@/mutations/journals/useUpdateJournalEntry";
import { Content } from "../new-entry/Content";
import { Title } from "../new-entry/Title";
import { ErrorMessage } from "../new-entry/ErrorMessage";
import { useDeleteJournalEntry } from "@/mutations/journals/useDeleteJournalEntry";
import { useRouter } from "next/navigation";
import { FeelingPicker } from "../new-entry/Feeling";
import { FEELING_COLORS, formatFeelingLabel } from "@/lib/feelingColors";
interface EntryDetailContentProps {
    entry: JournalEntry;
}

function arraysEqual<T extends string>(a: T[], b: T[]): boolean {
    if (a.length !== b.length) return false;
    return a.every((item, i) => item === b[i]);
}

export function EntryDetailContent({entry}: EntryDetailContentProps) {
    const router = useRouter();
    const mutation = useUpdateJournalEntry(entry.id);
    const deleteMutation = useDeleteJournalEntry(entry.id)
    const [title, setTitle] = useState<string>(entry.title);
    const [content, setContent] = useState<string>(entry.content);
    const [tagInput, setTagInput] = useState<string>("");
    const [tagError, setTagError] = useState<string>("")
    const [feeling, setFeeling] = useState<FeelingName[]>(entry.feeling ?? []);
    const [editingFeeling, setEditingFeeling] = useState(false);
    const [tags, setTags] = useState<string[]>(entry.tags ?? []);

    const addTag = () => {
        setTagError("")
        if (tags.length >= 4) {
            setTagError("You can add up to 4 tags per entry")
            return
        };
        const t = tagInput.trim().toLowerCase().replace(/^#/, "");
        if (!t) {
            setTagError("Tag cannot be empty")
            return
        }
        if (t.length > 15) {
            setTagError("Tag length cannot exceed 15 characters")
            return
        };
        if (tags.includes(t)) {
            setTagError("Tag already added")
            return
        }

        if (mutation.isError) mutation.reset();
        setTags((prev) => [...prev,  t])
        setTagInput("");
    }

    function handleTagInputChange(value: string) {
        setTagInput(value);
        if (tagError) setTagError("");
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        if (mutation.isError) mutation.reset();
        const { name, value } = e.target;
        if (name === "title") setTitle(value);
        if (name === "content") setContent(value);
    }

    function handleSave() {
        const payloadData = {
            title: title.trim(),
            content: content.trim(),
            feeling: feeling,
            tags: tags
        }
        mutation.mutate(payloadData);
    }

    function handleDelete() {
        const ok = window.confirm("Delete this entry? This can't be undone.");
        if (!ok) return;

        if (deleteMutation.isError) deleteMutation.reset()

        deleteMutation.mutate(undefined, {
            onSuccess: () => router.push("/journal"),
        });
    }

    const valid = title.trim().length >= 3 && content.trim().length >= 3; 
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    const entryFeelings = entry.feeling ?? [];
    const entryTags = entry.tags ?? [];
    const changed =
        trimmedTitle !== entry.title.trim() ||
        trimmedContent !== entry.content.trim() ||
        !arraysEqual(feeling, entryFeelings) ||
        !arraysEqual(tags, entryTags);

    const canSave = valid && changed;

    useEffect(() => {
        setTitle(entry.title);
        setContent(entry.content);
        setFeeling(entry.feeling ?? []);
        setEditingFeeling(false);
        setTags(entry.tags ?? []);
        setTagInput("");
        setTagError("");
    }, [entry.id]);

    useEffect(() => {
        if (deleteMutation.isPending) return;

        if (!valid || !changed) return;

        const id = window.setTimeout(() => {
            handleSave();
        }, 600);

        return () => clearTimeout(id);
    }, [title, content, feeling, tags, entry.title, entry.content, entry.feeling, entry.tags])

    return (
        <div className="flex-1 overflow-y-auto pb-24 md:pb-8 animate-fade-in-up">
          {/* Top bar */}
          <TopBar
            onBack={() => router.push("/journal")}
            handleSave={handleSave}
            handleDelete={handleDelete}
            saved={mutation.isSuccess && !changed}
            isSaving={mutation.isPending}
            canSave={canSave}
            deleteDisabled={mutation.isPending || deleteMutation.isPending}
          />

          <div className="px-5 py-6 space-y-6 max-w-2xl mx-auto">
            {mutation.isError && <ErrorMessage message={mutation.error.message} />}
            {deleteMutation.isError && <ErrorMessage message={deleteMutation.error.message} />}

            <Title
              title={title}
              onChange={handleChange}
              subtitle={formatJournalEntryDate(entry.created_at)}
            />

            <Content headerText="Journal entry" content={content} onChange={handleChange} />

            <div
              className="space-y-5 rounded-2xl p-5"
              style={{ background: "var(--app-surface)", border: "1px solid var(--app-border)" }}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-white">Feeling</p>
                  <button
                    type="button"
                    onClick={() => setEditingFeeling(!editingFeeling)}
                    className="text-xs font-medium transition-colors hover:text-indigo-300"
                    style={{ color: "#818CF8" }}
                    aria-expanded={editingFeeling}
                  >
                    {editingFeeling ? "Done" : "Change"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {feeling.length ? (
                    feeling.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium"
                        style={{
                          background: `${FEELING_COLORS[item]}18`,
                          color: FEELING_COLORS[item],
                          border: `1px solid ${FEELING_COLORS[item]}40`,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: FEELING_COLORS[item] }}
                          aria-hidden="true"
                        />
                        {formatFeelingLabel(item)}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs" style={{ color: "#94A3B8" }}>
                      No feelings selected
                    </span>
                  )}
                </div>
                {editingFeeling && (
                  <div className="mt-3 animate-fade-in-up">
                    <FeelingPicker
                      values={feeling}
                      onChange={(next) => {
                        if (mutation.isError) mutation.reset();
                        setFeeling(next);
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="pt-5" style={{ borderTop: "1px solid var(--app-border)" }}>
                <p className="mb-3 text-xs font-semibold text-white">Tags</p>
                <div className="mb-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                      style={{
                        background: "var(--app-surface-high)",
                        color: "#94A3B8",
                        border: "1px solid var(--app-border)",
                      }}
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => {
                          if (mutation.isError) mutation.reset();
                          setTags(tags.filter((existingTag) => existingTag !== tag));
                        }}
                        className="opacity-60 hover:opacity-100"
                        aria-label={`Remove ${tag} tag`}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M18 6L6 18M6 6l12 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </span>
                  ))}
                  {tags.length === 0 && (
                    <span className="text-xs" style={{ color: "var(--app-text-muted)" }}>
                      No tags yet
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(event) => handleTagInputChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add a tag..."
                    className="min-w-0 flex-1 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[var(--app-text-muted)]"
                    style={{ background: "var(--app-input)", border: "1px solid var(--app-border)" }}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    disabled={!tagInput.trim()}
                    className="rounded-xl px-4 py-2.5 text-sm font-medium transition-all hover:opacity-90 disabled:opacity-40"
                    style={{
                      background: "rgba(99,102,241,0.15)",
                      color: "#818CF8",
                      border: "1px solid rgba(99,102,241,0.2)",
                    }}
                  >
                    Add
                  </button>
                </div>
                {tagError && <ErrorMessage message={tagError} />}
              </div>
            </div>
          </div>
        </div>
    )
}