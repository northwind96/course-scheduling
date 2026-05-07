import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Box, Button, Card, CardActions, CardContent, Chip, Paper, Stack, TextField, Typography } from '@mui/material'
import type { Teacher, BusySlot } from '../models'
import { useSchedule } from '../ScheduleContext'

interface TeacherDraft {
  name: string
  teachingTypes: string
  date: string
  startTime: string
  endTime: string
}

export function TeacherPage() {
  const { data, setStatusMessage, addTeacher, deleteTeacher } = useSchedule()
  const [draft, setDraft] = useState<TeacherDraft>({
    name: '',
    teachingTypes: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  function normalizeTeachingTypes(input: string): string[] {
    return input
      .split(/[，,]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }

  function handleAdd() {
    const name = draft.name.trim()
    if (!name) {
      setStatusMessage('老师姓名不能为空。')
      return
    }

    if (data.teachers.some((teacher: Teacher) => teacher.name === name)) {
      setStatusMessage('老师姓名必须唯一。')
      return
    }

    const teachingTypes = normalizeTeachingTypes(draft.teachingTypes)
    if (teachingTypes.length === 0) {
      setStatusMessage('请至少填写一个教学类型。')
      return
    }

    const teacher: Teacher = {
      id: uuidv4(),
      name,
      teachingTypes,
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

    addTeacher(teacher)
    setDraft({ name: '', teachingTypes: '', date: '', startTime: '', endTime: '' })
    setStatusMessage(`老师 ${name} 已添加。`)
  }

  const formatBusySlots = (busySlots: BusySlot[]) =>
    busySlots.map((slot) => `${slot.date} ${slot.startTime}-${slot.endTime}`).join('；')

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            老师管理
          </Typography>
          <Typography color="text.secondary">录入老师姓名、可授课类型和不可排课时间段。</Typography>
        </Box>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            新增老师
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(5, 1fr)' },
              gap: 2,
            }}
          >
            <TextField label="姓名（唯一）" value={draft.name} onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))} />
            <TextField label="教学类型" value={draft.teachingTypes} onChange={(e) => setDraft((prev) => ({ ...prev, teachingTypes: e.target.value }))} placeholder="语文, 数学, 英语" />
            <TextField label="占用日期" type="date" value={draft.date} onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="开始时间" type="time" value={draft.startTime} onChange={(e) => setDraft((prev) => ({ ...prev, startTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="结束时间" type="time" value={draft.endTime} onChange={(e) => setDraft((prev) => ({ ...prev, endTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
          </Box>
          <Button sx={{ mt: 2 }} onClick={handleAdd}>
            添加老师
          </Button>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {data.teachers.length === 0 ? (
            <Paper sx={{ p: 3 }}>
              <Typography color="text.secondary">暂无老师，请先添加。</Typography>
            </Paper>
          ) : (
            data.teachers.map((teacher: Teacher) => (
              <Card key={teacher.id}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Typography variant="h6">{teacher.name}</Typography>
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                      {teacher.teachingTypes.map((type) => (
                        <Chip key={type} label={type} color="primary" variant="outlined" />
                      ))}
                    </Stack>
                    {teacher.busySlots.length > 0 && (
                      <Typography variant="body2" color="text.secondary">
                        占用时间：{formatBusySlots(teacher.busySlots)}
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button color="error" onClick={() => deleteTeacher(teacher.id)}>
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
