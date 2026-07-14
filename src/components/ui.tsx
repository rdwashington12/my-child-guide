"use client";

import { X } from "lucide-react";
import { cloneElement, forwardRef, isValidElement, useEffect, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" | "lg" }>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={cn("button", `button-${variant}`, `button-${size}`, className)} {...props} />
  ),
);
Button.displayName = "Button";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card", className)} {...props}>{children}</div>;
}

export function Badge({ children, tone = "teal", className }: { children: ReactNode; tone?: "teal" | "blue" | "sand" | "navy" | "rose"; className?: string }) {
  return <span className={cn("badge", `badge-${tone}`, className)}>{children}</span>;
}

export function Avatar({ name, color = "#d9eee9", size = "md" }: { name: string; color?: string; size?: "sm" | "md" | "lg" }) {
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <span className={cn("avatar", `avatar-${size}`)} style={{ background: color }} aria-hidden="true">{initials}</span>;
}

export function Progress({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="progress-wrap">
      {label && <div className="progress-label"><span>{label}</span><strong>{safe}%</strong></div>}
      <div className="progress" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progress"}><span style={{ width: `${safe}%` }} /></div>
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, size = "md", footer }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; size?: "sm" | "md" | "lg" | "full"; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = ""; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={cn("modal", `modal-${size}`)} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header">
          <div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
          <button className="icon-button" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}

interface FieldShellProps { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }
export function FieldShell({ label, hint, error, children, htmlFor }: FieldShellProps) {
  const generatedId = useId();
  const child = isValidElement(children) ? children as ReactElement<{ id?: string }> : null;
  const fieldId = htmlFor ?? child?.props.id ?? generatedId;
  return (
    <div className="field-shell">
      <div className="field-label-row"><label htmlFor={fieldId}>{label}</label>{hint && <span>{hint}</span>}</div>
      {child ? cloneElement(child, { id: fieldId }) : children}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => <input ref={ref} className={cn("input", className)} {...props} />);
Input.displayName = "Input";
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => <textarea ref={ref} className={cn("textarea", className)} {...props} />);
Textarea.displayName = "Textarea";
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...props }, ref) => <select ref={ref} className={cn("select", className)} {...props} />);
Select.displayName = "Select";

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (checked: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <label className="switch-row" htmlFor={id}>
      <span><strong>{label}</strong>{description && <small>{description}</small>}</span>
      <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="switch-ui" aria-hidden="true" />
    </label>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="toast" role="status"><span className="toast-check">✓</span>{message}</div>;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function LoadingScreen() {
  return (
    <div className="loading-shell" aria-label="Loading My Child Guide">
      <div className="loading-sidebar" />
      <main>
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-subtitle" />
        <div className="loading-grid"><div className="skeleton skeleton-card" /><div className="skeleton skeleton-card" /></div>
      </main>
    </div>
  );
}
