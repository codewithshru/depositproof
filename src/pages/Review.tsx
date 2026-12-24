import { Copy, FileDown, Link2, Link2Off, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import EntryCard from '../components/EntryCard'
import { Button, buttonClass, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getProperty, revokeShare, shareReport } from '../lib/api'
import { formatDate, formatDateTime, reportName } from '../lib/format'
import { printPage } from '../lib/photos'

export default function Review() {
  const { id = '', type } = useParams()
  const { data, error, reload } = useLoad(() => getProperty(id), id)
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />

  const report = type === 'move_out' ? data.moveOut : data.moveIn
  const back = { to: `/properties/${id}`, label: data.nickname }
  if (!report) return <PageTitle title="No report yet" back={back} />

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setProblem('')
    try {
      await action()
      await reload()
    } catch (e) {
      setProblem((e as Error).message)
    }
    setBusy(false)
  }

  function share() {
    const warning = report!.locked_at
      ? 'Make a new link? The old link will stop working.'
      : 'Share this report? After sharing, you cannot add, change or delete its photos.'
    if (!confirm(warning)) return
    run(async () => {
      setLink(await shareReport(report!.id))
      setCopied(false)
    })
  }

  return (
    <>
      <PageTitle title={`${reportName(report.type)} report`} back={back}>
        {data.nickname}, {data.address}. Moved in {formatDate(data.move_in_date)}.
        {report.locked_at && ` Shared and locked on ${formatDateTime(report.locked_at)}.`}
      </PageTitle>

      <section className="card no-print mb-10 max-w-xl space-y-4 p-6">
        <h2 className="text-xl font-semibold">Send to your landlord</h2>
        {link ? (
          <>
            <p className="text-muted">Copy this link now. For your safety it is not shown again, but you can always make a new one.</p>
            <input readOnly value={link} aria-label="Share link" className="field text-sm" onFocus={(e) => e.target.select()} />
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setProblem('Select the link and copy it.'))}>
                <Copy className="size-5" aria-hidden /> {copied ? 'Copied' : 'Copy link'}
              </Button>
              <a className={buttonClass('secondary')} target="_blank" rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`Please check the ${reportName(report.type).toLowerCase()} photos of our property: ${link}`)}`}>
                <MessageCircle className="size-5" aria-hidden /> Send on WhatsApp
              </a>
            </div>
          </>
        ) : (
          <>
            <p className="text-muted">
              {!report.locked_at
                ? 'Check every photo below first. Sharing locks the report so neither side can change it.'
                : report.shared
                  ? 'Your link is active. Lost it? Make a new one.'
                  : 'The link is turned off. Make a new one to share again.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button busy={busy} disabled={!report.entries.length} onClick={share}>
                <Link2 className="size-5" aria-hidden /> {report.locked_at ? 'Make a new link' : 'Lock and get link'}
              </Button>
              {report.shared && (
                <Button kind="danger" busy={busy} onClick={() => confirm('Turn off the link?') && run(() => revokeShare(report.id))}>
                  <Link2Off className="size-5" aria-hidden /> Turn off link
                </Button>
              )}
            </div>
          </>
        )}
        <ErrorNote>{problem}</ErrorNote>
      </section>

      <div className="no-print mb-6">
        <Button kind="secondary" onClick={printPage}>
          <FileDown className="size-5" aria-hidden /> Save as PDF
        </Button>
      </div>

      <div className="space-y-10">
        {data.rooms.map((room) => {
          const entries = report.entries.filter((e) => e.room_id === room.id)
          if (!entries.length) return null
          return (
            <section key={room.id} className="space-y-4">
              <h2 className="text-2xl font-semibold">{room.name}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2">
                {entries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} showResponse={report.locked_at !== null} />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
