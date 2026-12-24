import { Check, FileDown, MessageSquareWarning } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router'
import Comparison from '../components/Comparison'
import EntryCard from '../components/EntryCard'
import { Button, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { sharedReport } from '../lib/api'
import { formatDate, formatDateTime, reportName } from '../lib/format'
import { printPage } from '../lib/photos'
import { supabase } from '../lib/supabase'
import type { Answer, Entry, SharedReport } from '../lib/types'

export default function Shared() {
  const token = useLocation().hash.slice(1)
  if (!supabase) return <ErrorNote>Setup needed: add your Supabase keys to the .env file.</ErrorNote>
  return <SharedView key={token} token={token} />
}

function SharedView({ token }: { token: string }) {
  const { data, error } = useLoad(() => sharedReport(token), token)
  const [updated, setUpdated] = useState<SharedReport>()
  const [answers, setAnswers] = useState<Record<string, Omit<Answer, 'entryId'>>>({})
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  if (error) return <ErrorNote>{error}</ErrorNote>
  const report = updated ?? data
  if (!report) return <Loading />

  const waiting = report.entries.filter((e) => !e.response).length
  const chosen = Object.entries(answers)

  async function send() {
    if (!name.trim()) return setProblem('Enter your name.')
    if (chosen.some(([, a]) => a.status === 'dispute' && !a.comment.trim())) return setProblem('Add a short reason for each dispute.')
    if (!confirm(`Send ${chosen.length} answer(s) as ${name.trim()}? They cannot be changed afterwards.`)) return
    setBusy(true)
    setProblem('')
    try {
      setUpdated(await sharedReport(token, name.trim(), chosen.map(([entryId, a]) => ({ entryId, ...a }))))
      setAnswers({})
    } catch (e) {
      setProblem((e as Error).message)
    }
    setBusy(false)
  }

  const controls = (entry: Entry) => {
    if (entry.response) return null
    const answer = answers[entry.id]
    const choose = (status: Answer['status']) =>
      setAnswers((all) => ({ ...all, [entry.id]: { status, comment: all[entry.id]?.comment ?? '' } }))

    return (
      <div className="no-print space-y-2 border-t border-line pt-3">
        <div className="flex flex-wrap gap-2">
          <Button kind={answer?.status === 'agree' ? 'primary' : 'secondary'} aria-pressed={answer?.status === 'agree'} onClick={() => choose('agree')}>
            <Check className="size-4" aria-hidden /> Agree
          </Button>
          <Button kind={answer?.status === 'dispute' ? 'danger' : 'secondary'} aria-pressed={answer?.status === 'dispute'} onClick={() => choose('dispute')}>
            <MessageSquareWarning className="size-4" aria-hidden /> Dispute
          </Button>
        </div>
        {answer && (
          <input value={answer.comment} maxLength={300} aria-label="Comment" className="field"
            placeholder={answer.status === 'dispute' ? 'Why do you disagree?' : 'Comment (optional)'}
            onChange={(e) => setAnswers((all) => ({ ...all, [entry.id]: { ...answer, comment: e.target.value } }))} />
        )}
      </div>
    )
  }

  return (
    <>
      <PageTitle title={`${reportName(report.type)} report`}>
        {report.property.nickname}, {report.property.address}. Tenant moved in {formatDate(report.property.move_in_date)}. Shared{' '}
        {formatDateTime(report.sharedAt)}.
      </PageTitle>

      <p className="no-print card mb-6 max-w-xl p-4">
        {waiting
          ? 'Check each photo and tap Agree or Dispute. Then enter your name at the bottom and send. No account is needed.'
          : 'Every photo has been answered. Save a PDF copy for your records.'}
      </p>
      <div className="no-print mb-8">
        <Button kind="secondary" onClick={printPage}>
          <FileDown className="size-5" aria-hidden /> Save as PDF
        </Button>
      </div>

      {report.type === 'move_out' ? (
        <Comparison rooms={report.rooms} before={report.previous} after={report.entries} extra={controls} />
      ) : (
        <div className="space-y-10">
          {report.rooms.map((room) => {
            const entries = report.entries.filter((e) => e.room_id === room.id)
            if (!entries.length) return null
            return (
              <section key={room.id} className="space-y-4">
                <h2 className="text-2xl font-semibold">{room.name}</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2">
                  {entries.map((entry) => (
                    <EntryCard key={entry.id} entry={entry} showResponse>
                      {controls(entry)}
                    </EntryCard>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {waiting > 0 && (
        <div className="no-print card sticky bottom-3 mt-10 space-y-3 p-4">
          <ErrorNote>{problem}</ErrorNote>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your name" aria-label="Your name" className="field" />
            <Button busy={busy} disabled={!chosen.length} onClick={send} className="shrink-0">
              Send {chosen.length} of {waiting}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
