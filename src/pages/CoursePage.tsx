import { useMemo, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import WarningIcon from '@mui/icons-material/Warning'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import type { SlotInfo } from 'react-big-calendar'
import { format, getDay, parse, startOfWeek } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Course, CourseMode, Teacher, Classroom, Student } from '../models'
import { useSchedule } from '../ScheduleContext'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import './CoursePage.css'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 1 }),
  getDay,
  locales: { 'zh-CN': zhCN },
})

interface TimeRange {
  start: Date
  end: Date
}

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  isDraft?: boolean
}

interface CourseDraft {
  teachingType: string
  teacherName: string
  courseMode: CourseMode
  location: string
  date: string
  startTime: string
  endTime: string
  studentNames: string[]
}

const EMPTY_COURSE: CourseDraft = {
  teachingType: '',
  teacherName: '',
  courseMode: '1对1',
  location: '',
  date: '',
  startTime: '',
  endTime: '',
  studentNames: [],
}

function toTimeRange(date: string, startTime: string, endTime: string): TimeRange | null {
  if (!date || !startTime || !endTime) return null
  const start = new Date(`${date}T${startTime}:00`)
  const end = new Date(`${date}T${endTime}:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return null
  return { start, end }
}

function toBusySlotDraft(slotInfo: SlotInfo): { date: string; startTime: string; endTime: string } {
  return {
    date: format(slotInfo.start, 'yyyy-MM-dd'),
    startTime: format(slotInfo.start, 'HH:mm'),
    endTime: format(slotInfo.end, 'HH:mm'),
  }
}

function hasOverlap(range1: TimeRange, range2: TimeRange): boolean {
  return range1.start < range2.end && range2.start < range1.end
}

export function CoursePage() {
  const { data, setStatusMessage, addCourse, deleteCourse } = useSchedule()
  const [draft, setDraft] = useState<CourseDraft>(EMPTY_COURSE)

  const events = useMemo<CalendarEvent[]>(() => {
    const allEvents: CalendarEvent[] = []
    
    // 添加已保存的课程
    data.courses.forEach((course: Course) => {
      const range = toTimeRange(course.date, course.startTime, course.endTime)
      if (range) {
        allEvents.push({
          id: course.id,
          title: `${course.teachingType} | ${course.teacherName} | ${course.location}`,
          start: range.start,
          end: range.end,
          isDraft: false,
        })
      }
    })

    // 添加草稿事件（如果时间完整）
    const draftRange = toTimeRange(draft.date, draft.startTime, draft.endTime)
    if (draftRange && draft.date && draft.startTime && draft.endTime) {
      allEvents.push({
        id: '__draft__',
        title: `[编辑中] ${draft.teachingType || '新课程'}`,
        start: draftRange.start,
        end: draftRange.end,
        isDraft: true,
      })
    }

    return allEvents
  }, [data.courses, draft.date, draft.startTime, draft.endTime, draft.teachingType])

  const sortedCourses = useMemo(() => {
    return [...data.courses].sort((a, b) => {
      const aDate = `${a.date} ${a.startTime}`
      const bDate = `${b.date} ${b.startTime}`
      return aDate.localeCompare(bDate)
    })
  }, [data.courses])

  const knownTeachingTypes = useMemo(() => {
    return data.courseCategories.map((cat) => cat.name)
  }, [data.courseCategories])

  // 实时冲突检测
  const realTimeConflicts = useMemo<string[]>(() => {
    const conflicts: string[] = []
    const range = toTimeRange(draft.date, draft.startTime, draft.endTime)
    
    // 检查时间有效性
    if (draft.date && draft.startTime && draft.endTime && !range) {
      conflicts.push('课程时间无效')
      return conflicts
    }
    
    if (!range) return conflicts

    // 检查老师
    if (draft.teacherName) {
      const teacher = data.teachers.find((item: Teacher) => item.name === draft.teacherName)
      if (teacher) {
        // 检查老师的占用时间
        for (const slot of teacher.busySlots) {
          const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
          if (slotRange && hasOverlap(range, slotRange)) {
            conflicts.push(`⚠️ 老师 ${teacher.name} 在此时间段已被占用`)
            break
          }
        }
        
        // 检查与已有课程的冲突
        for (const existingCourse of data.courses) {
          const existingRange = toTimeRange(existingCourse.date, existingCourse.startTime, existingCourse.endTime)
          if (existingRange && hasOverlap(range, existingRange) && existingCourse.teacherName === draft.teacherName) {
            conflicts.push(`⚠️ 老师 ${teacher.name} 在此时间段有其他课程`)
            break
          }
        }
      }
    }

    // 检查教室
    if (draft.location) {
      const classroom = data.classrooms.find((item: Classroom) => item.location === draft.location)
      if (classroom) {
        // 检查教室的占用时间
        for (const slot of classroom.busySlots) {
          const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
          if (slotRange && hasOverlap(range, slotRange)) {
            conflicts.push(`⚠️ 教室 ${classroom.location} 在此时间段已被占用`)
            break
          }
        }
        
        // 检查与已有课程的冲突
        for (const existingCourse of data.courses) {
          const existingRange = toTimeRange(existingCourse.date, existingCourse.startTime, existingCourse.endTime)
          if (existingRange && hasOverlap(range, existingRange) && existingCourse.location === draft.location) {
            conflicts.push(`⚠️ 教室 ${classroom.location} 在此时间段有其他课程`)
            break
          }
        }
      }
    }

    // 检查学生
    if (draft.studentNames.length > 0) {
      for (const studentName of draft.studentNames) {
        const student = data.students.find((item: Student) => item.name === studentName)
        if (student) {
          // 检查学生的占用时间
          for (const slot of student.busySlots) {
            const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
            if (slotRange && hasOverlap(range, slotRange)) {
              conflicts.push(`⚠️ 学生 ${student.name} 在此时间段已被占用`)
              break
            }
          }
          
          // 检查与已有课程的冲突
          for (const existingCourse of data.courses) {
            const existingRange = toTimeRange(existingCourse.date, existingCourse.startTime, existingCourse.endTime)
            if (existingRange && hasOverlap(range, existingRange) && existingCourse.studentNames.includes(studentName)) {
              conflicts.push(`⚠️ 学生 ${student.name} 在此时间段有其他课程`)
              break
            }
          }
        }
      }
    }

    return conflicts
  }, [draft.date, draft.startTime, draft.endTime, draft.teacherName, draft.location, draft.studentNames, data])

  function handleCalendarSelect(slotInfo: SlotInfo) {
    const selected = toBusySlotDraft(slotInfo)
    setDraft((prev) => ({
      ...prev,
      date: selected.date,
      startTime: selected.startTime,
      endTime: selected.endTime,
    }))
    setStatusMessage('已从日历选择时间，请补充课程信息后保存。')
  }

  function handleEventPropGetter(event: CalendarEvent) {
    if (event.isDraft) {
      return {
        style: {
          backgroundColor: 'rgba(255, 193, 7, 0.35)',
          borderColor: 'rgb(255, 152, 0)',
          borderStyle: 'dashed',
          borderWidth: '3px',
          color: '#fff',
          fontStyle: 'italic',
          fontWeight: 800,
          textShadow: '0 0 2px rgba(0, 0, 0, 0.5)',
          boxShadow: '0 0 8px rgba(255, 152, 0, 0.4)',
          width: '99%',
          margin: '0',
          marginRight: 'auto',
        },
      }
    }
    return {}
  }

  function handleSelectEvent(event: CalendarEvent) {
    // 如果点击的是 draft event，清除选择
    if (event.isDraft) {
      setDraft(EMPTY_COURSE)
      setStatusMessage('已清除时间选择。')
    }
  }

  function getCourseConflict(candidate: CourseDraft): string | null {
    const range = toTimeRange(candidate.date, candidate.startTime, candidate.endTime)
    if (!range) return '课程时间无效。'

    const teacher = data.teachers.find((item: Teacher) => item.name === candidate.teacherName)
    if (!teacher) return '请选择已录入的老师。'
    if (!teacher.teachingTypes.includes(candidate.teachingType)) {
      return `老师 ${teacher.name} 不支持教学类型 ${candidate.teachingType}。`
    }

    const classroom = data.classrooms.find((item: Classroom) => item.location === candidate.location)
    if (!classroom) return '请选择已录入的教室。'

    if (candidate.courseMode === '1对1' && candidate.studentNames.length !== 1) {
      return '1对1 课程必须且只能选择 1 名学生。'
    }

    // 检查老师占用
    for (const slot of teacher.busySlots) {
      const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
      if (slotRange && hasOverlap(range, slotRange)) {
        return `老师时间冲突：${teacher.name}`
      }
    }

    // 检查教室占用
    for (const slot of classroom.busySlots) {
      const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
      if (slotRange && hasOverlap(range, slotRange)) {
        return `教室时间冲突：${classroom.location}`
      }
    }

    // 检查学生占用
    for (const studentName of candidate.studentNames) {
      const student = data.students.find((item: Student) => item.name === studentName)
      if (!student) return `学生 ${studentName} 不存在。`
      for (const slot of student.busySlots) {
        const slotRange = toTimeRange(slot.date, slot.startTime, slot.endTime)
        if (slotRange && hasOverlap(range, slotRange)) {
          return `学生时间冲突：${student.name}`
        }
      }
    }

    // 检查与已有课程的冲突
    for (const existingCourse of data.courses) {
      const existingRange = toTimeRange(existingCourse.date, existingCourse.startTime, existingCourse.endTime)
      if (!existingRange || !hasOverlap(range, existingRange)) continue

      if (existingCourse.teacherName === candidate.teacherName) {
        return `老师时间冲突：${candidate.teacherName}`
      }
      if (existingCourse.location === candidate.location) {
        return `教室时间冲突：${candidate.location}`
      }
      const hasStudentOverlap = existingCourse.studentNames.some((name: string) =>
        candidate.studentNames.includes(name),
      )
      if (hasStudentOverlap) {
        return `学生时间冲突`
      }
    }

    return null
  }

  function handleAddCourse() {
    const teachingType = draft.teachingType.trim()

    if (!teachingType) {
      setStatusMessage('请填写教学类型。')
      return
    }
    if (!draft.teacherName) {
      setStatusMessage('请选择老师。')
      return
    }
    if (!draft.location) {
      setStatusMessage('请选择教室。')
      return
    }
    if (!draft.date) {
      setStatusMessage('请选择课程日期。')
      return
    }
    if (!draft.startTime) {
      setStatusMessage('请填写开始时间。')
      return
    }
    if (!draft.endTime) {
      setStatusMessage('请填写结束时间。')
      return
    }

    const conflict = getCourseConflict({ ...draft, teachingType })
    if (conflict) {
      setStatusMessage(conflict)
      return
    }

    const course: Course = {
      id: uuidv4(),
      teachingType,
      teacherName: draft.teacherName,
      courseMode: draft.courseMode,
      location: draft.location,
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      studentNames: [...draft.studentNames],
    }

    addCourse(course)
    setDraft((prev) => ({ ...EMPTY_COURSE, teachingType: prev.teachingType }))
    setStatusMessage('课程排课成功。')
  }

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            课程排课
          </Typography>
          <Typography color="text.secondary">从左侧日历选择时间后，在右侧补充课程信息并保存。</Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', xl: '1.65fr 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <Stack spacing={3}>
            <Paper className="calendar-shell" sx={{ p: { xs: 1.5, md: 2 } }}>
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                selectable
                culture="zh-CN"
                views={['month', 'week', 'day', 'agenda']}
                defaultView="week"
                onSelectSlot={handleCalendarSelect}
                onSelectEvent={handleSelectEvent}
                eventPropGetter={handleEventPropGetter}
                style={{ height: 560 }}
              />
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
                <Typography variant="h6">课程清单</Typography>
                <Chip color="primary" label={`${sortedCourses.length} 门课程`} />
              </Box>
              {sortedCourses.length === 0 ? (
                <Typography color="text.secondary">暂无课程。</Typography>
              ) : (
                <Stack spacing={1.5} className="course-scroll-list">
                  {sortedCourses.map((course) => (
                    <Card key={course.id} variant="outlined">
                      <CardContent>
                        <Stack spacing={1.25}>
                          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                            <Chip size="small" label={course.teachingType} color="primary" />
                            <Chip size="small" label={course.courseMode} color="secondary" variant="outlined" />
                          </Stack>
                          <Typography variant="body1" sx={{ fontWeight: 700 }}>
                            {course.date} {course.startTime}-{course.endTime}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            老师：{course.teacherName} | 教室：{course.location}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            学生：{course.studentNames.length > 0 ? course.studentNames.join('、') : '未指定'}
                          </Typography>
                        </Stack>
                      </CardContent>
                      <CardActions sx={{ px: 2, pb: 2 }}>
                        <Button color="error" onClick={() => deleteCourse(course.id)}>
                          删除
                        </Button>
                      </CardActions>
                    </Card>
                  ))}
                </Stack>
              )}
            </Paper>
          </Stack>

          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h6">新增课程</Typography>

              {/* 实时冲突提示 */}
              {realTimeConflicts.length > 0 && (
                <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 1 }}>
                  <AlertTitle>时间冲突提示</AlertTitle>
                  <Stack spacing={0.5}>
                    {realTimeConflicts.map((conflict, idx) => (
                      <Typography key={idx} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {conflict}
                      </Typography>
                    ))}
                  </Stack>
                </Alert>
              )}

              <TextField
                label="教学类型"
                value={draft.teachingType}
                onChange={(e) => setDraft((prev) => ({ ...prev, teachingType: e.target.value }))}
                placeholder="如：数学"
                slotProps={{ htmlInput: { list: 'teaching-types' } }}
              />
              <datalist id="teaching-types">
                {knownTeachingTypes.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>

              <TextField
                select
                label="老师"
                value={draft.teacherName}
                onChange={(e) => setDraft((prev) => ({ ...prev, teacherName: e.target.value }))}
              >
                <MenuItem value="">请选择老师</MenuItem>
                {data.teachers.map((teacher: Teacher) => (
                  <MenuItem key={teacher.id} value={teacher.name}>
                    {teacher.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="课程类型"
                value={draft.courseMode}
                onChange={(e) => setDraft((prev) => ({ ...prev, courseMode: e.target.value as CourseMode }))}
              >
                <MenuItem value="1对1">1对1</MenuItem>
                <MenuItem value="1对多">1对多</MenuItem>
              </TextField>

              <TextField
                select
                label="教室"
                value={draft.location}
                onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
              >
                <MenuItem value="">请选择教室</MenuItem>
                {data.classrooms.map((room: Classroom) => (
                  <MenuItem key={room.id} value={room.location}>
                    {room.location}
                  </MenuItem>
                ))}
              </TextField>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                <TextField
                  label="日期"
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <TextField
                    label="开始时间"
                    type="time"
                    value={draft.startTime}
                    onChange={(e) => setDraft((prev) => ({ ...prev, startTime: e.target.value }))}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    label="结束时间"
                    type="time"
                    value={draft.endTime}
                    onChange={(e) => setDraft((prev) => ({ ...prev, endTime: e.target.value }))}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Box>
              </Box>

              <FormControl>
                <InputLabel id="student-select-label">学生列表（可不填）</InputLabel>
                <Select
                  labelId="student-select-label"
                  multiple
                  value={draft.studentNames}
                  input={<OutlinedInput label="学生列表（可不填）" />}
                  onChange={(e) => {
                    const value = e.target.value
                    setDraft((prev) => ({
                      ...prev,
                      studentNames: typeof value === 'string' ? value.split(',') : value,
                    }))
                  }}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                      {selected.map((name) => (
                        <Chip key={name} label={name} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {data.students.map((student: Student) => (
                    <MenuItem key={student.id} value={student.name}>
                      {student.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button 
                onClick={handleAddCourse}
                disabled={realTimeConflicts.length > 0}
                variant={realTimeConflicts.length > 0 ? 'outlined' : 'contained'}
                color={realTimeConflicts.length > 0 ? 'warning' : 'primary'}
              >
                {realTimeConflicts.length > 0 ? '请先解决时间冲突' : '保存课程'}
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </Box>
  )
}
