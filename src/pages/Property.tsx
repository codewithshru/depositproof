import { Camera, Columns2, Plus, Send, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import EntryCard from '../components/EntryCard'
import { Button, buttonClass, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { addRoom, deleteEntry, deleteProperty, getProperty, startMoveOut } from '../lib/api'
import { MAX_PHOTOS } from '../lib/constants'
import { formatDate, reportName } from '../lib/format'
import type { Entry, ReportType } from '../lib/types'

export default function Property() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data, error, reload } = useLoad(() => getProperty(id), id)
  const [chosen, setChosen] = useState<ReportType>()
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)

  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />

  const tab: ReportType = chosen ?? (data.moveOut ? 'move_out' : 'move_in')
  const report = tab === 'move_out' ? data.moveOut : data.moveIn
  const open = report !== null && !report.locked_at
  const full = (report?.entries.length ?? 0) >= MAX_PHOTOS

  async function run(action: () => Promise<unknown>) {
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

  function newRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const name = String(new FormData(form).get('room') ?? '').trim()
    if (!name) return
    run(async () => {
      await addRoom(id, name, data!.rooms.length)
      form.reset()
    })
  }

  async function remove() {
    if (!confirm('Delete this property with all its photos and reports? This cannot be undone.')) return
    setBusy(true)
    try {
      await deleteProperty(id)
      navigate('/properties', { replace: true })
    } catch (e) {
      setProblem((e as Error).message)
      setBusy(false)
    }
  }

  const removeEntry = (entry: Entry) => {
    if (confirm('Delete this photo?')) run(() => deleteEntry(entry.id, entry.photo_path!))
  }

  const addLink = (roomId: string, previous?: string) =>
    `/properties/${id}/add?report=${tab}&room=${roomId}${previous ? `&previous=${previous}` : ''}`

  return (
    <>
      <PageTitle title={data.nickname} back={{ to: '/properties', label: 'My properties' }}>
        {data.address}. Moved in {formatDate(data.move_in_date)}.
      </PageTitle>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        {data.moveOut ? (
          <div className="flex rounded-xl border border-line bg-white p-1" role="tablist">
            {(['move_in', 'move_out'] as const).map((type) => (
              <button key={type} type="button" role="tab" aria-selected={tab === type} onClick={() => setChosen(type)}
                className={`rounded-lg px-4 py-2 font-semibold transition ${tab === type ? 'bg-forest text-white' : 'text-muted'}`}>
                {reportName(type)}
              </button>
            ))}
          </div>
        ) : (
          data.moveIn?.locked_at && (
            <Button kind="secondary" busy={busy} onClick={() => run(async () => { await startMoveOut(id); setChosen('move_out') })}>
              <Camera className="size-5" aria-hidden /> Start move-out check
            </Button>
          )
        )}
        {report && report.entries.length > 0 && (
          <Link to={`/properties/${id}/review/${tab}`} className={buttonClass()}>
            <Send className="size-5" aria-hidden /> {report.locked_at ? 'Report and link' : 'Review and share'}
          </Link>
        )}
        {data.moveOut && (
          <Link to={`/properties/${id}/compare`} className={buttonClass('secondary')}>
            <Columns2 className="size-5" aria-hidden /> Before and after
          </Link>
        )}
      </div>

      <p className="mb-6 max-w-xl text-muted">
        {open
          ? tab === 'move_in'
            ? 'Photograph anything already damaged, and each main area of every room.'
            : 'Tap "Take again" under each old photo and match the same angle.'
          : 'This report is shared, so it is locked and cannot be changed.'}
      </p>
      <div className="mb-6"><ErrorNote>{problem || (full && open ? `This report has the maximum of ${MAX_PHOTOS} photos.` : '')}</ErrorNote></div>

      <div className="space-y-10">
        {data.rooms.map((room) => {
          const entries = report?.entries.filter((e) => e.room_id === room.id) ?? []
          const earlier = tab === 'move_out' ? (data.moveIn?.entries.filter((e) => e.room_id === room.id) ?? []) : []
          const waiting = open ? earlier.filter((o) => !entries.some((e) => e.previous_entry_id === o.id)) : []

          return (
            <section key={room.id} className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <h2 className="text-2xl font-semibold">{room.name}</h2>
                {open && !full && (
                  <Link to={addLink(room.id)} className={buttonClass('secondary')}>
                    <Plus className="size-5" aria-hidden /> Add photo
                  </Link>
                )}
              </div>
              {!entries.length && !waiting.length && <p className="text-muted">No photos yet.</p>}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {waiting.map((old) => (
                  <EntryCard key={old.id} entry={old} label="Move-in">
                    {!full && (
                      <Link to={addLink(room.id, old.id)} className={buttonClass()}>
                        <Camera className="size-5" aria-hidden /> Take again
                      </Link>
                    )}
                  </EntryCard>
                ))}
                {entries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} showResponse={!open} onDelete={open && !busy ? () => removeEntry(entry) : undefined} />
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <form onSubmit={newRoom} className="mt-10 flex max-w-md gap-3">
        <input name="room" maxLength={40} placeholder="Another room" aria-label="Room name" className="field" />
        <Button type="submit" kind="secondary" busy={busy}>Add room</Button>
      </form>

      <div className="mt-14 border-t border-line pt-6">
        <Button kind="danger" busy={busy} onClick={remove}>
          <Trash2 className="size-5" aria-hidden /> Delete property
        </Button>
      </div>
    </>
  )
}
