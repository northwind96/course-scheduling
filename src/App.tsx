import { Routes, Route } from 'react-router-dom'
import { Layout } from './Layout'
import { DashboardPage } from './pages/DashboardPage'
import { TeacherPage } from './pages/TeacherPage'
import { ClassroomPage } from './pages/ClassroomPage'
import { StudentPage } from './pages/StudentPage'
import { CourseTypePage } from './pages/CourseTypePage'
import { CoursePage } from './pages/CoursePage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="teachers" element={<TeacherPage />} />
        <Route path="classrooms" element={<ClassroomPage />} />
        <Route path="students" element={<StudentPage />} />
        <Route path="course-types" element={<CourseTypePage />} />
        <Route path="courses" element={<CoursePage />} />
      </Route>
    </Routes>
  )
}

