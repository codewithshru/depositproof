// Landlord access: returns one shared report for a valid token and saves responses.
import { createClient } from 'npm:@supabase/supabase-js@2'

// SUPABASE_SECRET_KEYS is a JSON list of the project's secret keys, filled in by Supabase
const secretKey = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default
const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey)

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function loadReport(token: string) {
  const { data, error } = await db
    .from('reports')
    .select('id, type, locked_at, property_id, properties(nickname, address, move_in_date)')
    .eq('share_token_hash', await sha256(token))
    .maybeSingle()
  if (error) throw error
  return data
}

async function view(report: NonNullable<Awaited<ReturnType<typeof loadReport>>>) {
  const columns = 'id, room_id, previous_entry_id, photo_path, tag, note, created_at'
  const [rooms, entries] = await Promise.all([
    db.from('rooms').select('id, name, position').eq('property_id', report.property_id).order('position'),
    db.from('entries').select(`${columns}, responses(reviewer_name, status, comment, created_at)`)
      .eq('report_id', report.id).order('created_at'),
  ])
  if (rooms.error) throw rooms.error
  if (entries.error) throw entries.error

  const previousIds = entries.data.map((e) => e.previous_entry_id).filter(Boolean)
  const previous = await db.from('entries').select(columns).in('id', previousIds)
  if (previous.error) throw previous.error

  const paths = [...entries.data, ...previous.data].map((e) => e.photo_path)
  const signed = paths.length ? await db.storage.from('photos').createSignedUrls(paths, 3600) : { data: [], error: null }
  if (signed.error) throw signed.error
  const urls = new Map(signed.data.map((s) => [s.path, s.signedUrl]))

  const clean = ({ photo_path, responses, ...entry }: Record<string, any>) => ({
    ...entry,
    url: urls.get(photo_path) ?? '',
    response: (Array.isArray(responses) ? responses[0] : responses) ?? null,
  })

  return {
    type: report.type,
    sharedAt: report.locked_at,
    property: report.properties,
    rooms: rooms.data,
    entries: entries.data.map(clean),
    previous: previous.data.map(clean),
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)

  try {
    const body = await request.json().catch(() => null)
    const token = body?.token
    if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return reply({ error: 'Link not found' }, 404)

    const report = await loadReport(token)
    if (!report) return reply({ error: 'Link not found' }, 404)

    if (body.responses !== undefined) {
      const name = typeof body.reviewerName === 'string' ? body.reviewerName.trim() : ''
      if (!name || name.length > 60) return reply({ error: 'Enter your name' }, 400)
      if (!Array.isArray(body.responses) || body.responses.length === 0 || body.responses.length > 40) {
        return reply({ error: 'Choose Agree or Dispute first' }, 400)
      }

      const own = await db.from('entries').select('id').eq('report_id', report.id)
      if (own.error) throw own.error
      const ids = new Set(own.data.map((e) => e.id))

      const rows = []
      for (const item of body.responses) {
        const comment = typeof item?.comment === 'string' ? item.comment.trim() : ''
        const valid = ids.has(item?.entryId) && ['agree', 'dispute'].includes(item.status) && comment.length <= 300
        if (!valid || (item.status === 'dispute' && !comment)) return reply({ error: 'Check your answers' }, 400)
        rows.push({ entry_id: item.entryId, reviewer_name: name, status: item.status, comment })
      }

      // The first answer for a photo is final
      const saved = await db.from('responses').upsert(rows, { onConflict: 'entry_id', ignoreDuplicates: true })
      if (saved.error) throw saved.error
    }

    return reply(await view(report))
  } catch (error) {
    console.error(error)
    return reply({ error: 'Something went wrong. Please try again.' }, 500)
  }
})
