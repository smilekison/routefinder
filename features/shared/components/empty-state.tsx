import type { ReactNode } from "react";
export function EmptyState({ title, description, action, icon = "✦" }: { title: string; description: string; action?: ReactNode; icon?: string }) {
 return <div className="empty-state"><span className="empty-state-icon" aria-hidden="true">{icon}</span><h3>{title}</h3><p>{description}</p>{action && <div>{action}</div>}</div>;
}
