import type { SearchRequest } from "@/lib/types";
export type SearchDraft = SearchRequest & { originText?: string };
export type SearchSubmission = { request: SearchRequest; submittedAt: string };
