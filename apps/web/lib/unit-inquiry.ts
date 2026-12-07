import { ApiError } from './api.ts'
import type { UserRole } from './auth.ts'
import type { InquiryOut, StudentInquiryItem } from './schemas.ts'

export type InquiryPanelState =
  | { kind: 'role_blocked'; role: Exclude<UserRole, 'student'> }
  | {
      kind: 'active_inquiry'
      inquiryId: string
      status: InquiryOut['status']
      createdNow: boolean
    }
  | { kind: 'form' }

export function isInquiryConflictError(error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return false
  }
  return error.status === 409 || error.body.code === 'INQUIRY_EXISTS'
}

export function findActiveUnitInquiry(
  unitId: string,
  items: StudentInquiryItem[] | undefined
): StudentInquiryItem | null {
  if (!unitId || !items?.length) {
    return null
  }
  return (
    items.find(
      (item) => item.unit_id === unitId && item.status !== 'closed'
    ) ?? null
  )
}

export function resolveInquiryPanelState(params: {
  role?: UserRole | null
  submitted: InquiryOut | null
  existingInquiry: StudentInquiryItem | null
}): InquiryPanelState {
  if (params.role && params.role !== 'student') {
    return { kind: 'role_blocked', role: params.role }
  }
  if (params.submitted) {
    return {
      kind: 'active_inquiry',
      inquiryId: params.submitted.inquiry_id,
      status: params.submitted.status,
      createdNow: true,
    }
  }
  if (params.existingInquiry && params.existingInquiry.status !== 'closed') {
    return {
      kind: 'active_inquiry',
      inquiryId: params.existingInquiry.inquiry_id,
      status: params.existingInquiry.status,
      createdNow: false,
    }
  }
  return { kind: 'form' }
}

const LOCAL_DEV_IMAGE_HOSTS = new Set(['localhost', '127.0.0.1'])

export function isSafeImageUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false
  }
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true
  }
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:') {
      return true
    }
    return parsed.protocol === 'http:' && LOCAL_DEV_IMAGE_HOSTS.has(parsed.hostname)
  } catch {
    return false
  }
}
