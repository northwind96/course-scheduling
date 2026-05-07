import { emptySchedule } from './models'
import type { ScheduleData } from './models'

const STORAGE_KEY = 'course-scheduling-data'

function normalizeData(raw: unknown): ScheduleData {
  if (!raw || typeof raw !== 'object') {
    return emptySchedule
  }

  const value = raw as Partial<ScheduleData>
  return {
    courses: Array.isArray(value.courses) ? value.courses : [],
    classrooms: Array.isArray(value.classrooms) ? value.classrooms : [],
    teachers: Array.isArray(value.teachers) ? value.teachers : [],
    students: Array.isArray(value.students) ? value.students : [],
    courseCategories: Array.isArray(value.courseCategories) ? value.courseCategories : [],
  }
}

export async function loadScheduleData(): Promise<ScheduleData> {
  if (window.desktopStore) {
    const result = await window.desktopStore.load()
    return normalizeData(result)
  }

  const fromLocalStorage = localStorage.getItem(STORAGE_KEY)
  if (!fromLocalStorage) {
    return emptySchedule
  }

  try {
    return normalizeData(JSON.parse(fromLocalStorage))
  } catch {
    return emptySchedule
  }
}

export async function saveScheduleData(data: ScheduleData): Promise<void> {
  if (window.desktopStore) {
    await window.desktopStore.save(data)
    return
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
