export type CourseMode = '1对1' | '1对多'

export interface BusySlot {
  date: string
  startTime: string
  endTime: string
}

export interface CourseCategory {
  id: string
  name: string
}

export interface Teacher {
  id: string
  name: string
  teachingTypes: string[]
  busySlots: BusySlot[]
}

export interface Classroom {
  id: string
  location: string
  busySlots: BusySlot[]
}

export interface Student {
  id: string
  name: string
  busySlots: BusySlot[]
}

export interface Course {
  id: string
  teachingType: string
  teacherName: string
  courseMode: CourseMode
  location: string
  date: string
  startTime: string
  endTime: string
  studentNames: string[]
}

export interface ScheduleData {
  courses: Course[]
  classrooms: Classroom[]
  teachers: Teacher[]
  students: Student[]
  courseCategories: CourseCategory[]
}

export const emptySchedule: ScheduleData = {
  courses: [],
  classrooms: [],
  teachers: [],
  students: [],
  courseCategories: [],
}
