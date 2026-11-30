"use client";
import { useCallback, useState } from "react";
import type { SearchRequest } from "@/lib/types";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
export function useSearchDraft(initial: SearchRequest) {
 const [draft, setDraft] = useState(initial);
 const update = useCallback(<K extends keyof SearchRequest>(key: K, value: SearchRequest[K]) => setDraft(current => ({ ...current, [key]: value })), []);
 const persist = useCallback(() => { sessionStorage.setItem(ROUTE_SEARCH_STORAGE_KEY, JSON.stringify(draft)); return draft; }, [draft]);
 return { draft, setDraft, update, persist };
}
