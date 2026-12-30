import type { LayoutSettings } from '@shared/types'
import { defaultSettings } from './reducer'

const KEY = 'layout-settings'

export const loadSettings = (): LayoutSettings => {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return defaultSettings
  }
}

export const saveSettings = (settings: LayoutSettings) => localStorage.setItem(KEY, JSON.stringify(settings))
