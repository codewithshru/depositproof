import type { ReactNode } from 'react'
import type { Entry, Room } from '../lib/types'
import EntryCard from './EntryCard'

// Before and after, side by side, grouped by room
export default function Comparison({
  rooms,
  before,
  after,
  extra,
}: {
  rooms: Room[]
  before: Entry[]
  after: Entry[]
  extra?: (entry: Entry) => ReactNode
}) {
  return (
    <div className="space-y-10">
      {rooms.map((room) => {
        const old = before.filter((e) => e.room_id === room.id)
        const added = after.filter((e) => e.room_id === room.id && !old.some((o) => o.id === e.previous_entry_id))
        if (!old.length && !added.length) return null

        const pairs = [
          ...old.map((o) => ({ before: o, after: after.filter((e) => e.previous_entry_id === o.id) })),
          ...added.map((a) => ({ before: undefined, after: [a] })),
        ]

        return (
          <section key={room.id} className="space-y-4">
            <h2 className="text-2xl font-semibold">{room.name}</h2>
            {pairs.map((pair) => (
              <div key={pair.before?.id ?? pair.after[0].id} className="grid grid-cols-2 gap-3 sm:gap-5">
                {pair.before ? (
                  <EntryCard entry={pair.before} label="Move-in" showResponse />
                ) : (
                  <div className="grid place-items-center rounded-2xl border border-dashed border-line p-4 text-sm text-muted">No move-in photo</div>
                )}
                <div className="space-y-3">
                  {pair.after.length ? (
                    pair.after.map((e) => (
                      <EntryCard key={e.id} entry={e} label="Move-out" showResponse>
                        {extra?.(e)}
                      </EntryCard>
                    ))
                  ) : (
                    <div className="grid h-full place-items-center rounded-2xl border border-dashed border-line p-4 text-sm text-muted">No move-out photo</div>
                  )}
                </div>
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}
