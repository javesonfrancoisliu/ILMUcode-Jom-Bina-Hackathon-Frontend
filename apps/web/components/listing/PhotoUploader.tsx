'use client'

import { useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  parseCloudinaryUploadConfig,
  uploadImageToCloudinary,
} from '@/lib/agent-helpers'

interface PhotoUploaderProps {
  photos: string[]
  onChange: (next: string[]) => void
  lockedCount?: number
  maxPhotos?: number
  minPhotos?: number
}

export function PhotoUploader({
  photos,
  onChange,
  lockedCount = 0,
  maxPhotos = 10,
  minPhotos = 1,
}: PhotoUploaderProps) {
  const [urlInput, setUrlInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cloudinaryConfig = parseCloudinaryUploadConfig(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  )

  const addUrl = () => {
    setError(null)
    const trimmed = urlInput.trim()
    if (!trimmed) return
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setError('Photo URL must start with http:// or https://.')
        return
      }
      if (trimmed.length > 500) {
        setError('Photo URL must be 500 characters or fewer.')
        return
      }
    } catch {
      setError('Enter a valid image URL.')
      return
    }
    if (photos.length >= maxPhotos) {
      setError(`Maximum ${maxPhotos} photos allowed.`)
      return
    }
    if (photos.includes(trimmed)) {
      setError('This photo URL has already been added.')
      return
    }
    onChange([...photos, trimmed])
    setUrlInput('')
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length === 0) return
    if (!cloudinaryConfig) {
      setError(
        'Cloudinary upload is not configured. Paste an HTTPS image URL below or configure Cloudinary env vars.'
      )
      return
    }
    const availableSlots = maxPhotos - photos.length
    if (availableSlots <= 0) {
      setError(`Maximum ${maxPhotos} photos allowed.`)
      return
    }

    setError(null)
    setUploading(true)
    try {
      const uploaded: string[] = []
      for (const file of files.slice(0, availableSlots)) {
        const secureUrl = await uploadImageToCloudinary(file, cloudinaryConfig)
        if (secureUrl.length > 500) {
          throw new Error('Uploaded photo URL exceeds the 500-character limit.')
        }
        uploaded.push(secureUrl)
      }
      onChange([...photos, ...uploaded])
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const removeAt = (index: number) => {
    onChange(photos.filter((_, current) => current !== index))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>
          Photos ({photos.length} / {maxPhotos})
        </Label>
        <span
          className={
            photos.length >= minPhotos
              ? 'text-xs font-medium text-primary'
              : 'text-xs text-warning'
          }
        >
          {photos.length >= minPhotos
            ? `Ready to publish (${minPhotos}+ ${minPhotos === 1 ? 'photo' : 'photos'})`
            : `Need at least ${minPhotos} ${minPhotos === 1 ? 'photo' : 'photos'} to publish`}
        </span>
      </div>

      {cloudinaryConfig ? (
        <label className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-outline bg-surface p-6 text-center cursor-pointer hover:border-primary transition-colors">
          <Upload className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-sm font-medium text-on-surface">
            {uploading ? 'Uploading photos...' : 'Click to upload photos via Cloudinary'}
          </span>
          <span className="text-xs text-on-surface-variant">
            JPG, PNG, WebP up to {maxPhotos} images
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading || photos.length >= maxPhotos}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="rounded-lg border border-outline bg-surface-variant/40 p-4 text-xs text-on-surface-variant">
          Direct file upload activates once NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and
          NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET are set. Paste HTTPS image URLs below for now.
        </div>
      )}

      <div className="flex gap-2">
        <Input
          type="url"
          placeholder="https://res.cloudinary.com/.../room-photo.jpg"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          aria-label="Photo image URL"
        />
        <Button
          type="button"
          variant="outline"
          onClick={addUrl}
          disabled={!urlInput.trim() || photos.length >= maxPhotos}
        >
          <ImagePlus className="h-4 w-4 mr-1" aria-hidden="true" />
          Add URL
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative group rounded-lg border border-outline overflow-hidden bg-surface-variant aspect-video"
            >
              <img
                src={url}
                alt={`Unit photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              {idx >= lockedCount && (
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="absolute top-2 right-2 rounded-md bg-charcoal/80 text-on-charcoal p-1.5 opacity-90 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <span className="absolute bottom-2 left-2 rounded bg-charcoal/80 px-2 py-0.5 text-xs text-on-charcoal">
                #{idx + 1}{idx < lockedCount ? ' · Saved' : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
