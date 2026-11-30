export type AsyncState = "idle" | "loading" | "success" | "error";
export type Option<T extends string = string> = { value: T; label: string; description?: string };
export type NavigationItem = { href: string; label: string; description: string; icon: string; group: "workspace" | "manage" };
