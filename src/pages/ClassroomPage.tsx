import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Box, Button, Card, CardActions, CardContent, Paper, Stack, TextField, Typography } from '@mui/material'
import type { Classroom, BusySlot } from '../models'
import { useSchedule } from '../ScheduleContext'

interface ClassroomDraft {
  location: string
  date: string
  startTime: string
  endTime: string
}

export function ClassroomPage() {
  const { data, setStatusMessage, addClassroom, deleteClassroom } = useSchedule()
  const [draft, setDraft] = useState<ClassroomDraft>({
    location: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  function handleAdd() {
    const location = draft.location.trim()
    if (!location) {
      setStatusMessage('教室位置不能为空。')
      return
    }

    if (data.classrooms.some((room: Classroom) => room.location === location)) {
      setStatusMessage('教室位置必须唯一。')
      return
    }

    const classroom: Classroom = {
      id: uuidv4(),
      location,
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

    addClassroom(classroom)
    setDraft({ location: '', date: '', startTime: '', endTime: '' })
    setStatusMessage(`教室 ${location} 已添加。`)
  }

  const formatBusySlots = (busySlots: BusySlot[]) =>
    busySlots.map((slot) => `${slot.date} ${slot.startTime}-${slot.endTime}`).join('；')

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            教室管理
          </Typography>
          <Typography color="text.secondary">维护教室位置和不可用时间，供课程排课页选择。</Typography>
        </Box>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            新增教室
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            <TextField label="位置（唯一）" value={draft.location} onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))} placeholder="如：101 教室" />
            <TextField label="占用日期" type="date" value={draft.date} onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="开始时间" type="time" value={draft.startTime} onChange={(e) => setDraft((prev) => ({ ...prev, startTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="结束时间" type="time" value={draft.endTime} onChange={(e) => setDraft((prev) => ({ ...prev, endTime: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} />
          </Box>
          <Button sx={{ mt: 2 }} onClick={handleAdd}>
            添加教室
          </Button>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {data.classrooms.length === 0 ? (
            <Paper sx={{ p: 3 }}>
              <Typography color="text.secondary">暂无教室，请先添加。</Typography>
            </Paper>
          ) : (
            data.classrooms.map((classroom: Classroom) => (
              <Card key={classroom.id}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Typography variant="h6">{classroom.location}</Typography>
                    {classroom.busySlots.length > 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        占用时间：{formatBusySlots(classroom.busySlots)}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        当前没有占用时间
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button color="error" onClick={() => deleteClassroom(classroom.id)}>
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
