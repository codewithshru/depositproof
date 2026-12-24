import { CircleCheck, CircleDashed, MessageSquareWarning, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatDateTime } from '../lib/format'
import type { Entry } from '../lib/types'

export function ResponseLine({ response }: { response: Entry['response'] }) {
  if (!response) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <CircleDashed className="size-4" aria-hidden /> Not reviewed
      </p>
    )
  }
  const agreed = response.status === 'agree'
  const Icon = agreed ? CircleCheck : MessageSquareWarning
  return (
    <div className={`text-sm ${agreed ? 'text-forest' : 'text-rust'}`}>
      <p className="flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden />
        {agreed ? 'Agreed' : 'Disputed'} by {response.reviewer_name}
      </p>
      {response.comment && <p className="mt-1">{response.comment}</p>}
    </div>
  )
}

export default function EntryCard({
  entry,
  label,
  onDelete,
  showResponse,
  children,
}: {
  entry: Entry
  label?: string
  onDelete?: () => void
  showResponse?: boolean
  children?: ReactNode
}) {
  return (
    <article className="card lift overflow-hidden">
      <img src={entry.url} alt={`${entry.tag}: ${entry.note || 'photo'}`} loading="lazy" className="aspect-4/3 w-full bg-mint object-cover" />
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-forest">{entry.tag}</span>
          {onDelete && (
            <button type="button" onClick={onDelete} className="no-print text-muted hover:text-rust" aria-label="Delete this photo">
              <Trash2 className="size-5" />
            </button>
          )}
        </div>
        {entry.note && <p>{entry.note}</p>}
        <p className="text-xs text-muted">
          {label && `${label} · `}
          {formatDateTime(entry.created_at)}
        </p>
        {showResponse && <ResponseLine response={entry.response} />}
        {children}
      </div>
    </article>
  )
}
