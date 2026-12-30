import type { PhotoprintApi } from '@shared/types'

declare global {
  interface Window {
    photoprint: PhotoprintApi
  }
}
