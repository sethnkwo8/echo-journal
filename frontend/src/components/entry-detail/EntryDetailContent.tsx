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
import { Feeling } from "../new-entry/Feeling";
import { Tags } from "../new-entry/Tags";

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

            <Feeling
              selected={feeling}
              onChange={(next) => {
                if (mutation.isError) mutation.reset();
                setFeeling(next);
              }}
            />

            <Tags
              tags={tags}
              tagInput={tagInput}
              onTagInputChange={handleTagInputChange}
              onTagsChange={(next) => {
                setTagError("");
                if (mutation.isError) mutation.reset();
                setTags(next);
              }}
              addTag={addTag}
              tagError={tagError}
            />
          </div>
        </div>
    )
}