import { CircleAlert, LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'

const styles = {
  primary: 'bg-forest text-white hover:bg-forest-dark shadow-lg shadow-forest/25',
  secondary: 'border border-line bg-white text-ink hover:border-forest',
  danger: 'border border-rust/40 bg-white text-rust hover:bg-rust hover:text-white',
}

export const buttonClass = (kind: keyof typeof styles = 'primary') =>
  `inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold transition active:scale-[0.98] disabled:opacity-50 ${styles[kind]}`

export function Button({
  kind,
  busy,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof styles; busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={busy || props.disabled} className={`${buttonClass(kind)} ${props.className ?? ''}`}>
      {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-rust/30 bg-rust/10 p-4 text-rust">
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  )
}

export function Loading() {
  return (
    <div className="flex items-center gap-3 py-10 text-muted" role="status">
      <LoaderCircle className="size-5 animate-spin" aria-hidden /> Loading…
    </div>
  )
}

export function PageTitle({ title, children, back }: { title: string; children?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className="rise mb-8 space-y-3">
      {back && (
        <Link to={back.to} className="no-print inline-block text-sm font-semibold text-forest hover:underline">
          ← {back.label}
        </Link>
      )}
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {children && <p className="max-w-xl text-muted">{children}</p>}
    </header>
  )
}
