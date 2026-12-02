// frontend/src/utils/entryMatchesSearch.ts

import { formatFeelingLabel } from "@/lib/feelingColors";
import { JournalEntry } from "@/types/journal";

export function entryMatchesSearch(entry: JournalEntry, rawQuery: string): boolean {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return true;

    if (entry.title.trim().toLowerCase().includes(query)) return true;
    if (entry.content.trim().toLowerCase().includes(query)) return true;

    const tagQuery = query.replace(/^#/, "");
    for (const tag of entry.tags ?? []) {
        const normalized = tag.toLowerCase();
        if (normalized.includes(query) || normalized.includes(tagQuery)) return true;
    }

    for (const feeling of entry.feeling ?? []) {
        if (feeling.includes(query)) return true;
        if (formatFeelingLabel(feeling).toLowerCase().includes(query)) return true;
    }

    return false;
}