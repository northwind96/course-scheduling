/// <reference types="vite/client" />

import type { ScheduleData } from './models'

declare global {
  interface Window {
    desktopStore?: {
      load: () => Promise<ScheduleData | null>
      save: (payload: ScheduleData) => Promise<boolean>
    }
  }
}

export {}
