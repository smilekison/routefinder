import type { ReactNode } from "react";
export function SectionCard({ title, description, action, children, className = "" }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
 return <section className={["section-card", className].filter(Boolean).join(" ")}>{(title || description || action) && <div className="section-card-header"><div>{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>{action}</div>}<div className="section-card-content">{children}</div></section>;
}
