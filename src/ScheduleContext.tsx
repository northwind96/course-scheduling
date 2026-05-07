import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { ScheduleData, Teacher, Classroom, Student, Course, CourseCategory } from './models'
import { loadScheduleData, saveScheduleData } from './storage'

interface ScheduleContextType {
  data: ScheduleData
  isReady: boolean
  statusMessage: string
  setStatusMessage: (msg: string) => void

  addTeacher: (teacher: Teacher) => void
  addClassroom: (classroom: Classroom) => void
  addStudent: (student: Student) => void
  addCourse: (course: Course) => void
  addCourseCategory: (category: CourseCategory) => void

  deleteTeacher: (id: string) => void
  deleteClassroom: (id: string) => void
  deleteStudent: (id: string) => void
  deleteCourse: (id: string) => void
  deleteCourseCategory: (id: string) => void
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined)

export function ScheduleProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ScheduleData>({
    courses: [],
    classrooms: [],
    teachers: [],
    students: [],
    courseCategories: [],
  })
  const [isReady, setIsReady] = useState(false)
  const [statusMessage, setStatusMessage] = useState('正在加载数据...')

  // 初始化加载
  useEffect(() => {
    let active = true

    void loadScheduleData().then((loaded) => {
      if (!active) return
      setData(loaded)
      setIsReady(true)
      setStatusMessage('数据已就绪。')
    })

    return () => {
      active = false
    }
  }, [])

  // 自动保存
  useEffect(() => {
    if (!isReady) return
    void saveScheduleData(data)
  }, [data, isReady])

  const addTeacher = (teacher: Teacher) => {
    setData((prev) => ({ ...prev, teachers: [...prev.teachers, teacher] }))
  }

  const addClassroom = (classroom: Classroom) => {
    setData((prev) => ({ ...prev, classrooms: [...prev.classrooms, classroom] }))
  }

  const addStudent = (student: Student) => {
    setData((prev) => ({ ...prev, students: [...prev.students, student] }))
  }

  const addCourse = (course: Course) => {
    setData((prev) => ({ ...prev, courses: [...prev.courses, course] }))
  }

  const deleteTeacher = (id: string) => {
    setData((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((t) => t.id !== id),
    }))
  }

  const deleteClassroom = (id: string) => {
    setData((prev) => ({
      ...prev,
      classrooms: prev.classrooms.filter((c) => c.id !== id),
    }))
  }

  const deleteStudent = (id: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }))
  }

  const deleteCourse = (id: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }))
  }

  const addCourseCategory = (category: CourseCategory) => {
    setData((prev) => ({ ...prev, courseCategories: [...prev.courseCategories, category] }))
  }

  const deleteCourseCategory = (id: string) => {
    setData((prev) => ({
      ...prev,
      courseCategories: prev.courseCategories.filter((c) => c.id !== id),
    }))
  }

  return (
    <ScheduleContext.Provider
      value={{
        data,
        isReady,
        statusMessage,
        setStatusMessage,
        addTeacher,
        addClassroom,
        addStudent,
        addCourse,
        addCourseCategory,
        deleteTeacher,
        deleteClassroom,
        deleteStudent,
        deleteCourse,
        deleteCourseCategory,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  )
}

export function useSchedule() {
  const context = useContext(ScheduleContext)
  if (!context) {
    throw new Error('useSchedule must be used within ScheduleProvider')
  }
  return context
}
