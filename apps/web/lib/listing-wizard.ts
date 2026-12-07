import {
  type GenderPolicy,
  type GeocodeResultOut,
  PG_INT4_MAX,
  type PropertyCreate,
  PropertyCreateSchema,
  type PropertyUpdate,
  PropertyUpdateSchema,
  type UnitCreate,
  UnitCreateSchema,
  type UnitUpdate,
  UnitUpdateSchema,
  type UniversityOut,
} from './schemas.ts'
import { parseMoney } from './utils.ts'

export interface ListingFormData {
  area: string
  public_address: string
  address_private: string
  lat: string
  lng: string
  title: string
  rent_rm: string
  deposit_months: string
  available_from: string
  min_lease_months: string
  gender_policy: GenderPolicy
  room_type: string
  amenities: string[]
  photos: string[]
}

export interface StepValidationResult {
  valid: boolean
  fieldErrors: Record<string, string>
  summary: string | null
}

export const DEFAULT_LISTING_FORM: ListingFormData = {
  area: '',
  public_address: '',
  address_private: '',
  lat: '',
  lng: '',
  title: '',
  rent_rm: '',
  deposit_months: '2',
  available_from: new Date().toISOString().split('T')[0],
  min_lease_months: '12',
  gender_policy: 'any',
  room_type: 'middle',
  amenities: ['wifi', 'aircon'],
  photos: [],
}

function parseCoordinate(raw: string, min: number, max: number): number | null {
  const trimmed = raw.trim()
  if (!trimmed) {
    return null
  }
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value < min || value > max) {
    return null
  }
  return value
}

function parseNonNegativeInteger(raw: string): number | null {
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) {
    return null
  }
  const value = Number(trimmed)
  return Number.isSafeInteger(value) ? value : null
}

function isIsoDateString(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return false
  }
  const parsed = new Date(`${raw}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(raw)
}

export function validateListingStep(
  step: 1 | 2 | 3,
  formData: ListingFormData,
  publishAfter: boolean
): StepValidationResult {
  const fieldErrors: Record<string, string> = {}

  if (step === 1) {
    const area = formData.area.trim()
    const publicAddress = formData.public_address.trim()
    const privateAddress = formData.address_private.trim()
    const lat = parseCoordinate(formData.lat, -90, 90)
    const lng = parseCoordinate(formData.lng, -180, 180)

    if (!area) {
      fieldErrors.area = 'Enter the neighbourhood or area (e.g., Cyberjaya).'
    } else if (area.length > 120) {
      fieldErrors.area = 'Area must be 120 characters or fewer.'
    }
    if (!publicAddress) {
      fieldErrors.public_address = 'Enter a building or street name.'
    } else if (publicAddress.length > 255) {
      fieldErrors.public_address = 'Public address must be 255 characters or fewer.'
    }
    if (privateAddress.length > 255) {
      fieldErrors.address_private = 'Private address must be 255 characters or fewer.'
    }
    if (lat === null) {
      fieldErrors.lat = 'Search an address, pick a nearby university, or Use My GPS to pin this location.'
    }
    if (lng === null) {
      fieldErrors.lng = 'Search an address, pick a nearby university, or Use My GPS to pin this location.'
    }
  }

  if (step === 2) {
    const title = formData.title.trim()
    const rentSen = parseMoney(formData.rent_rm)
    const depositMonths = parseNonNegativeInteger(formData.deposit_months)
    const minLeaseMonths = parseNonNegativeInteger(formData.min_lease_months)

    if (!title) {
      fieldErrors.title = 'Enter a descriptive room title.'
    } else if (title.length > 160) {
      fieldErrors.title = 'Room title must be 160 characters or fewer.'
    }
    if (!formData.rent_rm.trim() || !Number.isFinite(rentSen) || rentSen <= 0) {
      fieldErrors.rent_rm = 'Enter a monthly rent above RM 0.'
    } else if (rentSen > PG_INT4_MAX) {
      fieldErrors.rent_rm = 'Monthly rent exceeds the maximum allowed amount.'
    }
    if (depositMonths === null) {
      fieldErrors.deposit_months = 'Deposit must be 0 or a whole number of months.'
    }
    if (!isIsoDateString(formData.available_from)) {
      fieldErrors.available_from = 'Choose a valid move-in date.'
    }
    if (minLeaseMonths === null || minLeaseMonths < 1) {
      fieldErrors.min_lease_months = 'Minimum lease must be at least 1 month.'
    }
  }

  if (step === 3 && publishAfter && formData.photos.length < 3) {
    fieldErrors.photos = 'Add at least 3 room photos before publishing.'
  }

  const messages = Object.values(fieldErrors)
  return {
    valid: messages.length === 0,
    fieldErrors,
    summary: messages.length > 0 ? messages[0] : null,
  }
}

export function applyGeocodeResult(
  prev: ListingFormData,
  match: GeocodeResultOut
): ListingFormData {
  return {
    ...prev,
    area: match.area.trim() || prev.area,
    public_address: match.public_address.trim() || prev.public_address,
    lat: match.lat.toFixed(6),
    lng: match.lng.toFixed(6),
  }
}

export function applyUniversityPreset(
  prev: ListingFormData,
  university: UniversityOut
): ListingFormData {
  if (university.lat == null || university.lng == null) {
    return prev
  }
  const area = university.short_name?.trim() || university.name.trim()
  return {
    ...prev,
    area,
    public_address: `Near ${university.name.trim()}`.slice(0, 255),
    lat: university.lat.toFixed(6),
    lng: university.lng.toFixed(6),
  }
}

export function buildPropertyPayload(formData: ListingFormData): PropertyCreate {
  return PropertyCreateSchema.parse({
    area: formData.area.trim(),
    public_address: formData.public_address.trim(),
    address_private: formData.address_private.trim() || formData.public_address.trim(),
    lat: Number(formData.lat.trim()),
    lng: Number(formData.lng.trim()),
  })
}

export function buildPropertyUpdatePayload(formData: ListingFormData): PropertyUpdate {
  return PropertyUpdateSchema.parse(buildPropertyPayload(formData))
}

export function buildUnitCreatePayload(
  propertyId: string,
  formData: ListingFormData
): UnitCreate {
  return UnitCreateSchema.parse({
    property_id: propertyId,
    ...buildUnitUpdatePayload(formData),
  })
}

export function getNextPhotoPosition(photos: ReadonlyArray<{ position: number }>): number {
  return photos.reduce((max, photo) => Math.max(max, photo.position), -1) + 1
}

export function buildUnitUpdatePayload(formData: ListingFormData): UnitUpdate {
  return UnitUpdateSchema.parse({
    title: formData.title.trim(),
    rent_sen: parseMoney(formData.rent_rm),
    deposit_months: Number(formData.deposit_months.trim()),
    available_from: formData.available_from,
    min_lease_months: Number(formData.min_lease_months.trim()),
    gender_policy: formData.gender_policy,
    room_type: formData.room_type || null,
    amenities: formData.amenities,
  })
}
