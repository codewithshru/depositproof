import { Camera } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { addEntry, getProperty } from '../lib/api'
import { TAGS } from '../lib/constants'

export default function AddEntry() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { data, error } = useLoad(() => getProperty(id), id)
  const [file, setFile] = useState<File>()
  const [preview, setPreview] = useState('')
  const [tag, setTag] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />

  const report = params.get('report') === 'move_out' ? data.moveOut : data.moveIn
  const room = data.rooms.find((r) => r.id === params.get('room'))
  const previous = data.moveIn?.entries.find((e) => e.id === params.get('previous'))
  const back = { to: `/properties/${id}`, label: data.nickname }

  if (!report || !room || report.locked_at) {
    return <PageTitle title="Cannot add a photo here" back={back}>This report is locked or the room no longer exists.</PageTitle>
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!file) return setProblem('Take a photo first.')
    if (!tag) return setProblem('Tap a tag.')
    setBusy(true)
    setProblem('')
    try {
      await addEntry({ propertyId: id, reportId: report!.id, roomId: room!.id, previousId: previous?.id ?? null, file, tag, note: note.trim() })
      navigate(back.to, { replace: true })
    } catch (e) {
      setProblem((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <PageTitle title={`${room.name} photo`} back={back}>
        {previous ? 'Match the angle of the old photo below.' : 'Stand so the whole area is clear and well lit.'}
      </PageTitle>
      <form onSubmit={save} className="card rise max-w-xl space-y-5 p-6">
        {previous && (
          <figure className="space-y-2">
            <img src={previous.url} alt="Move-in photo" className="w-full rounded-xl" />
            <figcaption className="text-sm text-muted">Move-in: {previous.tag} {previous.note && `· ${previous.note}`}</figcaption>
          </figure>
        )}
        <label className="grid cursor-pointer place-items-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-line transition focus-within:border-forest hover:border-forest">
          {preview ? (
            <img src={preview} alt="Your new photo" className="w-full" />
          ) : (
            <span className="grid place-items-center gap-2 py-10 font-semibold text-forest">
              <Camera className="size-10" aria-hidden /> Take photo
            </span>
          )}
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => setFile(e.target.files?.[0])} />
        </label>
        <fieldset className="space-y-3">
          <legend className="font-semibold">What does it show?</legend>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((name) => (
              <button key={name} type="button" aria-pressed={tag === name} onClick={() => setTag(name)}
                className={`rounded-full border px-4 py-2 transition ${tag === name ? 'border-forest bg-forest text-white' : 'border-line bg-white'}`}>
                {name}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block space-y-1.5 font-semibold">
          Note (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Stain near the window" className="field font-normal" />
        </label>
        <ErrorNote>{problem}</ErrorNote>
        <Button type="submit" busy={busy}>Save photo</Button>
      </form>
    </>
  )
}
