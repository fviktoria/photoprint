import { useId } from 'react'
import { type Frame, type PageLayout, placePhoto, type Placement } from '@shared/layout'
import type { LayoutSettings, Photo } from '@shared/types'

type FramePointer = { photo: Photo; frame: Frame; placement: Placement }

type PageSheetProps = {
  layout: PageLayout
  photos: Photo[]
  settings: LayoutSettings
  source: 'previewUrl' | 'fullUrl'
  className?: string
  label?: string
  selectedId?: string
  onImageLoad?: () => void
  onImageError?: () => void
  onFramePointerDown?: (event: React.PointerEvent<SVGGElement>, target: FramePointer) => void
}

const CUT_LINE = 0.15

export const PageSheet = ({
  layout: { page, frames },
  photos,
  settings,
  source,
  className,
  label,
  selectedId,
  onImageLoad,
  onImageError,
  onFramePointerDown
}: PageSheetProps) => {
  const clipId = useId()

  return (
    <svg viewBox={`0 0 ${page.width} ${page.height}`} className={className} role="img" aria-label={label}>
      <rect width={page.width} height={page.height} fill="#fff" />
      {photos.map((photo, index) => {
        const frame = frames[index]
        const placement = placePhoto(photo, frame, settings)
        const { width, height, centerX, centerY, angle } = placement
        return (
          <g key={index} onPointerDown={(event) => onFramePointerDown?.(event, { photo, frame, placement })}>
            <clipPath id={`${clipId}-${index}`}>
              <rect x={frame.x} y={frame.y} width={frame.width} height={frame.height} />
            </clipPath>
            <g clipPath={`url(#${clipId}-${index})`}>
              <image
                href={photo[source]}
                x={-width / 2}
                y={-height / 2}
                width={width}
                height={height}
                preserveAspectRatio="none"
                transform={`translate(${centerX} ${centerY}) rotate(${angle})`}
                onLoad={onImageLoad}
                onError={onImageError}
              />
            </g>
            {settings.cutLines && (
              <rect
                x={frame.x - CUT_LINE / 2}
                y={frame.y - CUT_LINE / 2}
                width={frame.width + CUT_LINE}
                height={frame.height + CUT_LINE}
                fill="none"
                stroke="#888"
                strokeWidth={CUT_LINE}
              />
            )}
            {photo.id === selectedId && (
              <rect
                x={frame.x}
                y={frame.y}
                width={frame.width}
                height={frame.height}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={3}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
