import { compressPhoto } from './photos'
import { supabase } from './supabase'
import type { Answer, Property, PropertyDetail, Report, ReportType, SharedReport } from './types'

// Pages that call these only render once Supabase is configured
const db = () => supabase!

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data
}

const PROPERTY_COLUMNS = 'id, nickname, address, move_in_date, deposit_amount'

export async function listProperties(): Promise<Property[]> {
  return check(await db().from('properties').select(PROPERTY_COLUMNS).order('created_at', { ascending: false })) ?? []
}

export async function getProperty(id: string): Promise<PropertyDetail> {
  const row: any = check(
    await db()
      .from('properties')
      .select(
        `${PROPERTY_COLUMNS}, rooms(id, name, position),
         reports(id, type, locked_at, share_token_hash,
           entries(id, room_id, previous_entry_id, photo_path, tag, note, created_at,
             responses(reviewer_name, status, comment, created_at)))`,
      )
      .eq('id', id)
      .maybeSingle(),
  )
  if (!row) throw new Error('This property was not found.')

  const paths: string[] = row.reports.flatMap((r: any) => r.entries.map((e: any) => e.photo_path))
  const signed = paths.length ? check(await db().storage.from('photos').createSignedUrls(paths, 3600)) : []
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]))

  const toReport = (type: ReportType): Report | null => {
    const report = row.reports.find((r: any) => r.type === type)
    if (!report) return null
    return {
      id: report.id,
      type,
      locked_at: report.locked_at,
      shared: report.share_token_hash !== null,
      entries: report.entries
        .map(({ responses, ...entry }: any) => ({
          ...entry,
          url: urls.get(entry.photo_path) ?? '',
          response: (Array.isArray(responses) ? responses[0] : responses) ?? null,
        }))
        .sort((a: any, b: any) => a.created_at.localeCompare(b.created_at)),
    }
  }

  const { reports: _reports, rooms, ...property } = row
  return {
    ...property,
    rooms: rooms.sort((a: any, b: any) => a.position - b.position),
    moveIn: toReport('move_in'),
    moveOut: toReport('move_out'),
  }
}

export async function createProperty(input: Omit<Property, 'id'>, rooms: string[]): Promise<string> {
  const { id } = check(await db().from('properties').insert(input).select('id').single())!
  try {
    check(await db().from('reports').insert({ property_id: id, type: 'move_in' }))
    check(await db().from('rooms').insert(rooms.map((name, position) => ({ property_id: id, name, position }))))
  } catch (error) {
    await db().from('properties').delete().eq('id', id) // do not leave a half-made property
    throw error
  }
  return id
}

export async function deleteProperty(id: string) {
  const { data } = await db().auth.getUser()
  const folder = `${data.user!.id}/${id}`
  check(await db().from('properties').delete().eq('id', id))

  // Photos can be removed once no report refers to them
  for (;;) {
    const files = check(await db().storage.from('photos').list(folder, { limit: 100 })) ?? []
    if (!files.length) break
    const removed = check(await db().storage.from('photos').remove(files.map((f) => `${folder}/${f.name}`)))
    if (!removed?.length) break
  }
}

export async function addRoom(propertyId: string, name: string, position: number) {
  check(await db().from('rooms').insert({ property_id: propertyId, name, position }))
}

export async function startMoveOut(propertyId: string) {
  check(await db().from('reports').insert({ property_id: propertyId, type: 'move_out' }))
}

export async function addEntry(input: {
  propertyId: string
  reportId: string
  roomId: string
  previousId: string | null
  file: File
  tag: string
  note: string
}) {
  const { data } = await db().auth.getUser()
  const path = `${data.user!.id}/${input.propertyId}/${crypto.randomUUID()}.jpg`
  const photo = await compressPhoto(input.file)
  check(await db().storage.from('photos').upload(path, photo, { contentType: 'image/jpeg' }))

  const saved = await db().from('entries').insert({
    report_id: input.reportId,
    room_id: input.roomId,
    previous_entry_id: input.previousId,
    photo_path: path,
    tag: input.tag,
    note: input.note,
  })
  if (saved.error) {
    await db().storage.from('photos').remove([path])
    throw new Error(saved.error.message)
  }
}

export async function deleteEntry(id: string, path: string) {
  check(await db().from('entries').delete().eq('id', id))
  await db().storage.from('photos').remove([path])
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

// The link's secret stays in the browser; the database stores only its fingerprint
export async function shareReport(reportId: string): Promise<string> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)))
  const hash = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))))
  check(await db().rpc('share_report', { p_report: reportId, p_token_hash: hash }))
  return `${window.location.origin}/shared#${token}`
}

export async function revokeShare(reportId: string) {
  check(await db().rpc('revoke_share', { p_report: reportId }))
}

export async function sharedReport(token: string, reviewerName?: string, responses?: Answer[]): Promise<SharedReport> {
  const { data, error } = await db().functions.invoke('swift-worker', { body: { token, reviewerName, responses } })
  if (error) {
    const body = await error.context?.json?.().catch(() => null)
    throw new Error(body?.error ?? 'Could not reach the server. Please try again.')
  }
  return data
}
