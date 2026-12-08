import { z } from 'zod'
import { ApiError } from './api.ts'
import { buildTelHref, sanitizePhoneDigits } from './match-helpers.ts'

export const AGENT_LIST_LIMIT = 50

export function shouldHydrateAgentProfile(hydrated: boolean, isPending: boolean): boolean {
  return !hydrated && !isPending
}

export function formatStudentDisplayLabel(
  studentName: string | null | undefined,
  fallback = 'Student member'
): string {
  const clean = (studentName || '').trim()
  return clean || fallback
}

export function formatUnitDisplayTitle(
  unitTitle: string | null | undefined,
  fallback = 'Student room'
): string {
  const clean = (unitTitle || '').trim()
  return clean || fallback
}

export interface CloudinaryUploadConfig {
  cloudName: string
  uploadPreset: string
  uploadUrl: string
}

function extractValidationErrors(details: unknown): string | null {
  if (!details || typeof details !== 'object' || !('errors' in details)) {
    return null
  }
  const rawErrors = (details as { errors?: unknown }).errors
  if (!Array.isArray(rawErrors) || rawErrors.length === 0) {
    return null
  }
  const formatted = rawErrors
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return ''
      }
      const record = entry as { loc?: unknown; msg?: unknown }
      const rawMsg =
        typeof record.msg === 'string'
          ? record.msg.replace(/^Value error,\s*/i, '').trim()
          : ''
      if (!rawMsg) {
        return ''
      }
      const locParts = Array.isArray(record.loc)
        ? record.loc.filter(
            (part): part is string =>
              typeof part === 'string' && !['body', 'query', 'path'].includes(part)
          )
        : []
      return locParts.length > 0 ? `${locParts.join('.')}: ${rawMsg}` : rawMsg
    })
    .filter(Boolean)
  return formatted.length > 0 ? formatted.join(' ') : null
}

export function formatApiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.body.message === 'Request validation failed.') {
      const detailSummary = extractValidationErrors(err.body.details)
      if (detailSummary) {
        return detailSummary
      }
    }
    return err.body.message
  }
  if (err instanceof z.ZodError) {
    const messages = Array.from(
      new Set(
        err.issues
          .map((issue) => issue.message.trim())
          .filter(Boolean)
      )
    )
    return messages.length > 0
      ? messages.join(' ')
      : 'Please check the highlighted fields and try again.'
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return 'Request failed. Please try again.'
}

export function isListingLimitError(err: unknown): boolean {
  if (!(err instanceof ApiError)) {
    return false
  }
  return err.status === 402 || err.body.code === 'LISTING_LIMIT_REACHED'
}

export function safePhoneHref(phone: string | null | undefined): string | null {
  if (!phone || /^[a-zA-Z]+:/.test(phone.trim())) {
    return null
  }
  return buildTelHref(phone)
}

export function safeWhatsappHref(phone: string | null | undefined): string | null {
  if (!phone || /^[a-zA-Z]+:/.test(phone.trim())) {
    return null
  }
  const digits = sanitizePhoneDigits(phone)
  if (digits.length < 7 || digits.length > 15) {
    return null
  }
  return `https://wa.me/${digits}`
}

export function parseCloudinaryUploadConfig(
  cloudName: string | undefined,
  uploadPreset: string | undefined
): CloudinaryUploadConfig | null {
  const cleanCloud = cloudName?.trim()
  const cleanPreset = uploadPreset?.trim()
  if (
    !cleanCloud ||
    !cleanPreset ||
    cleanCloud === 'your_cloud_name' ||
    cleanPreset === 'your_upload_preset'
  ) {
    return null
  }
  return {
    cloudName: cleanCloud,
    uploadPreset: cleanPreset,
    uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cleanCloud)}/image/upload`,
  }
}

export async function uploadImageToCloudinary(
  file: File,
  config: CloudinaryUploadConfig
): Promise<string> {
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', config.uploadPreset)

  const response = await fetch(config.uploadUrl, {
    method: 'POST',
    body,
  })
  if (!response.ok) {
    throw new Error(`Upload failed (${response.status}). Check Cloudinary preset settings.`)
  }
  const payload = (await response.json()) as { secure_url?: unknown }
  if (typeof payload.secure_url !== 'string' || !payload.secure_url.startsWith('https://')) {
    throw new Error('Cloudinary did not return an HTTPS image URL.')
  }
  return payload.secure_url
}
