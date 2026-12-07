'use client'

import { useMemo, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/cn'
import { isSafeImageUrl } from '@/lib/unit-inquiry'

export interface GalleryPhoto {
  id: string
  url: string
  position: number
}

export function PhotoGalleryLightbox({
  photos,
  title,
  emptyLabel = 'No photos uploaded yet',
}: {
  photos: GalleryPhoto[]
  title: string
  emptyLabel?: string
}) {
  const sortedPhotos = useMemo(
    () => [...photos].sort((a, b) => a.position - b.position),
    [photos]
  )
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({})

  const markFailed = (url: string) => {
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }))
  }

  const total = sortedPhotos.length
  const activePhoto = activeIndex !== null ? sortedPhotos[activeIndex] ?? null : null

  function showPrevious() {
    if (total <= 1) return
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + total) % total))
  }

  function showNext() {
    if (total <= 1) return
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % total))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (total <= 1) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      showPrevious()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      showNext()
    }
  }

  if (total === 0) {
    return (
      <div className="aspect-[16/10] rounded-xl border border-outline bg-surface-variant flex items-center justify-center text-on-surface-variant">
        {emptyLabel}
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        {sortedPhotos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View ${title} photo ${index + 1} of ${total}`}
            className={cn(
              'group relative rounded-xl overflow-hidden border border-outline bg-surface-variant cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              index === 0 ? 'sm:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
            )}
          >
            {!isSafeImageUrl(photo.url) || failedUrls[photo.url] ? (
              <div className="w-full h-full flex items-center justify-center text-body-sm text-on-surface-variant">
                Photo unavailable
              </div>
            ) : (
              <img
                src={photo.url}
                alt={`${title} photo ${index + 1}`}
                onError={() => markFailed(photo.url)}
                className="w-full h-full object-cover hover:scale-[1.03] group-hover:scale-[1.03] transition-transform duration-200"
              />
            )}
            {index === 0 && total > 1 && (
              <span className="absolute bottom-md right-md px-md py-xs rounded-full bg-charcoal/80 text-white text-label-sm tabular-nums">
                1 / {total} photos
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog
        open={activePhoto !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActiveIndex(null)
          }
        }}
      >
        <DialogContent
          onKeyDown={handleKeyDown}
          className="max-w-4xl w-[95vw] p-lg sm:p-2xl bg-surface-elevated border-outline"
        >
          <DialogHeader>
            <DialogTitle className="pr-8 truncate">{title}</DialogTitle>
            <DialogDescription className="tabular-nums">
              {activeIndex !== null ? `Photo ${activeIndex + 1} of ${total}` : ''}
            </DialogDescription>
          </DialogHeader>

          {activePhoto && activeIndex !== null && (
            <div className="space-y-md">
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-variant border border-outline flex items-center justify-center">
                {!isSafeImageUrl(activePhoto.url) || failedUrls[activePhoto.url] ? (
                  <p className="text-body-sm text-on-surface-variant">Photo unavailable</p>
                ) : (
                  <img
                    src={activePhoto.url}
                    alt={`${title} photo ${activeIndex + 1} of ${total}`}
                    onError={() => markFailed(activePhoto.url)}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-md">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={total <= 1}
                  onClick={showPrevious}
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-4 h-4 mr-xs" aria-hidden="true" />
                  Previous
                </Button>

                <span className="text-label-md text-on-surface-variant tabular-nums">
                  {activeIndex + 1} / {total}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={total <= 1}
                  onClick={showNext}
                  aria-label="Next photo"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-xs" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
