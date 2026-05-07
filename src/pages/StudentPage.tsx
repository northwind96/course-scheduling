import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Box, Button, Card, CardActions, CardContent, Paper, Stack, TextField, Typography } from '@mui/material'
import type { Student, BusySlot } from '../models'
import { useSchedule } from '../ScheduleContext'

interface StudentDraft {
  name: string
  date: string
  startTime: string
  endTime: string
}

export function StudentPage() {
  const { data, setStatusMessage, addStudent, deleteStudent } = useSchedule()
  const [draft, setDraft] = useState<StudentDraft>({
    name: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  function handleAdd() {
    const name = draft.name.trim()
    if (!name) {
      setStatusMessage('学生姓名不能为空。')
      return
    }

    if (data.students.some((student: Student) => student.name === name)) {
      setStatusMessage('学生姓名必须唯一。')
      return
    }

    const student: Student = {
      id: uuidv4(),
      name,
      busySlots:
        draft.date && draft.startTime && draft.endTime
          ? [
              {
                date: draft.date,
                startTime: draft.startTime,
                endTime: draft.endTime,
              },
            ]
          : [],
    }

    addStudent(student)
    setDraft({ name: '', date: '', startTime: '', endTime: '' })
    setStatusMessage(`学生 ${name} 已添加。`)
  }

  const formatBusySlots = (busySlots: BusySlot[]) =>
    busySlots.map((slot) => `${slot.date} ${slot.startTime}-${slot.endTime}`).join('；')

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            学生管理
          </Typography>
          <Typography color="text.secondary">录入学生姓名以及已有占用时间，排课时会自动做冲突检测。</Typography>
        </Box>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            新增学生
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            <TextField label="姓名（唯一）" value={draft.name} onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))} placeholder="请输入学生姓名" />
            <TextField label="占用日期" type="date" value={draft.date} onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="开始时间" type="time" value={draft.startTime} onChange={(e) => setDraft((prev) => ({ ...prev, startTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="结束时间" type="time" value={draft.endTime} onChange={(e) => setDraft((prev) => ({ ...prev, endTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
          </Box>
          <Button sx={{ mt: 2 }} onClick={handleAdd}>
            添加学生
          </Button>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {data.students.length === 0 ? (
            <Paper sx={{ p: 3 }}>
              <Typography color="text.secondary">暂无学生，请先添加。</Typography>
            </Paper>
          ) : (
            data.students.map((student: Student) => (
              <Card key={student.id}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Typography variant="h6">{student.name}</Typography>
                    {student.busySlots.length > 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        占用时间：{formatBusySlots(student.busySlots)}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        当前没有占用时间
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button color="error" onClick={() => deleteStudent(student.id)}>
                    删除
                  </Button>
                </CardActions>
              </Card>
            ))
          )}
        </Box>
      </Stack>
    </Box>
  )
}
