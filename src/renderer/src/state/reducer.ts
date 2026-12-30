import type { LayoutSettings, Photo } from '@shared/types'

export type State = { settings: LayoutSettings; photos: Photo[]; selectedId: string | null }

export type Action =
  | { type: 'settings'; changes: Partial<LayoutSettings> }
  | { type: 'add'; photos: Photo[] }
  | { type: 'update'; id: string; changes: Partial<Photo> }
  | { type: 'select'; id: string | null }
  | { type: 'move'; id: string; toIndex: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' }

export const defaultSettings: LayoutSettings = {
  pageSize: 'A4',
  orientation: 'portrait',
  mode: 'grid',
  rows: 2,
  columns: 2,
  photoWidth: 100,
  photoHeight: 150,
  margin: 8,
  gap: 4,
  fit: 'fill',
  autoTurn: true,
  cutLines: false
}

export const initialState: State = { settings: defaultSettings, photos: [], selectedId: null }

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.changes } }
    case 'add':
      return { ...state, photos: [...state.photos, ...action.photos] }
    case 'update':
      return {
        ...state,
        photos: state.photos.map((photo) => (photo.id === action.id ? { ...photo, ...action.changes } : photo))
      }
    case 'select':
      return { ...state, selectedId: action.id }
    case 'move': {
      const moved = state.photos.find(({ id }) => id === action.id)
      if (!moved) return state
      const rest = state.photos.filter(({ id }) => id !== action.id)
      return { ...state, photos: rest.toSpliced(action.toIndex, 0, moved) }
    }
    case 'remove':
      return {
        ...state,
        photos: state.photos.filter(({ id }) => id !== action.id),
        selectedId: state.selectedId === action.id ? null : state.selectedId
      }
    case 'clear':
      return { ...state, photos: [], selectedId: null }
  }
}
