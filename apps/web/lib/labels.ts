const AMENITY_LABELS: Record<string, string> = {
  wifi: 'Wi-Fi',
  aircon: 'Aircon',
  washing_machine: 'Washing machine',
  washer: 'Washing machine',
  study_desk: 'Study desk',
}

const ROOM_TYPE_LABELS: Record<string, string> = {
  single: 'Single room',
  master: 'Master room',
  middle: 'Middle room',
  shared: 'Shared room',
  sharing: 'Shared room',
}

const STATUS_LABELS: Record<string, string> = {
  published: 'Published',
  draft: 'Draft',
  paused: 'Paused',
  rented: 'Rented',
  archived: 'Archived',
  open: 'Open',
  quoted: 'Quoted',
}

const BREAKDOWN_LABELS: Record<string, string> = {
  room_type: 'Room type',
  budget: 'Budget',
  commute: 'Commute',
  amenities: 'Amenities',
  lease: 'Lease',
  trust: 'Trust',
  university: 'University',
  lifestyle: 'Lifestyle',
  move_in: 'Move-in',
  affinity: 'Affinity',
}

const SLEEP_SCHEDULE_LABELS: Record<string, string> = {
  early: 'Early bird',
  early_bird: 'Early bird',
  flexible: 'Flexible',
  late: 'Night owl',
  night_owl: 'Night owl',
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .replace(/_/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function toSentenceCase(value: string): string {
  const normalized = value.trim().replace(/_/g, ' ').replace(/\s+/g, ' ')
  if (!normalized) {
    return ''
  }
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase()
}

export function formatAmenityLabel(value: string): string {
  const key = value.trim().toLowerCase()
  if (!key) {
    return ''
  }
  return AMENITY_LABELS[key] ?? toTitleCase(value)
}

export function formatRoomTypeLabel(value: string | null | undefined): string {
  if (!value) {
    return ''
  }
  const key = value.trim().toLowerCase()
  if (!key) {
    return ''
  }
  return ROOM_TYPE_LABELS[key] ?? toSentenceCase(value)
}

export function formatStatusLabel(value: string): string {
  const key = value.trim().toLowerCase()
  if (!key) {
    return ''
  }
  return STATUS_LABELS[key] ?? toSentenceCase(value)
}

export function formatBreakdownLabel(value: string): string {
  const key = value.trim().toLowerCase()
  if (!key) {
    return ''
  }
  return BREAKDOWN_LABELS[key] ?? toSentenceCase(value)
}

export function formatSleepScheduleLabel(value: string | null | undefined): string {
  if (!value) {
    return ''
  }
  const key = value.trim().toLowerCase()
  if (!key) {
    return ''
  }
  return SLEEP_SCHEDULE_LABELS[key] ?? toSentenceCase(value)
}
