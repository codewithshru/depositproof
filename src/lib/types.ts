export type ReportType = 'move_in' | 'move_out'

export interface Response {
  reviewer_name: string
  status: 'agree' | 'dispute'
  comment: string
  created_at: string
}

export interface Entry {
  id: string
  room_id: string
  previous_entry_id: string | null
  tag: string
  note: string
  created_at: string
  url: string
  photo_path?: string
  response: Response | null
}

export interface Room {
  id: string
  name: string
  position: number
}

export interface Report {
  id: string
  type: ReportType
  locked_at: string | null
  shared: boolean
  entries: Entry[]
}

export interface Property {
  id: string
  nickname: string
  address: string
  move_in_date: string
  deposit_amount: number | null
}

export interface PropertyDetail extends Property {
  rooms: Room[]
  moveIn: Report | null
  moveOut: Report | null
}

export interface SharedReport {
  type: ReportType
  sharedAt: string
  property: Pick<Property, 'nickname' | 'address' | 'move_in_date'>
  rooms: Room[]
  entries: Entry[]
  previous: Entry[]
}

export interface Answer {
  entryId: string
  status: 'agree' | 'dispute'
  comment: string
}
