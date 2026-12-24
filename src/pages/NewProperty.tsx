import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, ErrorNote, PageTitle } from '../components/ui'
import { createProperty } from '../lib/api'
import { ROOM_SUGGESTIONS } from '../lib/constants'

export default function NewProperty() {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState<string[]>(['Living room', 'Bedroom', 'Kitchen', 'Bathroom'])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const toggle = (name: string) =>
    setRooms((current) => (current.includes(name) ? current.filter((r) => r !== name) : [...current, name]))

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '').trim()
    if (!text('nickname') || !text('address')) return setError('Enter a name and an address.')
    if (!rooms.length) return setError('Choose at least one room.')

    setBusy(true)
    setError('')
    try {
      const id = await createProperty(
        {
          nickname: text('nickname'),
          address: text('address'),
          move_in_date: text('move_in_date'),
          deposit_amount: text('deposit') ? Number(text('deposit')) : null,
        },
        rooms,
      )
      navigate(`/properties/${id}`, { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <PageTitle title="Add a property" back={{ to: '/properties', label: 'My properties' }}>
        This takes a minute. You can add more rooms later.
      </PageTitle>
      <form onSubmit={save} className="card rise max-w-xl space-y-5 p-6">
        <label className="block space-y-1.5 font-semibold">
          Short name
          <input name="nickname" required maxLength={60} placeholder="Flat 302" className="field font-normal" />
        </label>
        <label className="block space-y-1.5 font-semibold">
          Address
          <textarea name="address" required maxLength={250} rows={2} className="field font-normal" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block space-y-1.5 font-semibold">
            Move-in date
            <input name="move_in_date" type="date" required className="field font-normal" />
          </label>
          <label className="block space-y-1.5 font-semibold">
            Deposit (optional)
            <input name="deposit" type="number" min="0" max="9999999999" step="any" inputMode="decimal" className="field font-normal" />
          </label>
        </div>
        <fieldset className="space-y-3">
          <legend className="font-semibold">Rooms</legend>
          <div className="flex flex-wrap gap-2">
            {ROOM_SUGGESTIONS.map((name) => {
              const on = rooms.includes(name)
              return (
                <button key={name} type="button" aria-pressed={on} onClick={() => toggle(name)}
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 transition ${on ? 'border-forest bg-mint font-semibold text-forest' : 'border-line bg-white'}`}>
                  {on && <Check className="size-4" aria-hidden />} {name}
                </button>
              )
            })}
          </div>
        </fieldset>
        <ErrorNote>{error}</ErrorNote>
        <Button type="submit" busy={busy}>Save property</Button>
      </form>
    </>
  )
}
