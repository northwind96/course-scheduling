import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import {
  Box,
  Paper,
  TextField,
  Button,
  Stack,
  Card,
  CardContent,
  Typography,
  IconButton,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import type { CourseCategory } from '../models'
import { useSchedule } from '../ScheduleContext'

export function CourseTypePage() {
  const { data, setStatusMessage, addCourseCategory, deleteCourseCategory } = useSchedule()
  const [name, setName] = useState('')

  function handleAdd() {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setStatusMessage('课程类型名称不能为空。')
      return
    }

    if (data.courseCategories.some((cat: CourseCategory) => cat.name === trimmedName)) {
      setStatusMessage('课程类型名称必须唯一。')
      return
    }

    const category: CourseCategory = {
      id: uuidv4(),
      name: trimmedName,
    }

    addCourseCategory(category)
    setName('')
    setStatusMessage(`课程类型 ${trimmedName} 已添加。`)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        课程类型管理
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3, mb: 3 }}>
        {/* 添加表单 */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            新增课程类型
          </Typography>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="课程类型名称"
              placeholder="如：语文、数学、英语"
              value={name}
              onChange={(e) => setName(e.target.value)}
              variant="outlined"
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleAdd()
              }}
            />
            <Button variant="contained" onClick={handleAdd} size="large" sx={{ py: 1.5 }}>
              添加课程类型
            </Button>
          </Stack>
        </Paper>

        {/* 统计信息 */}
        <Paper
          sx={{ p: 3, textAlign: 'center', bgcolor: 'primary.light', color: 'primary.dark' }}
        >
          <Typography variant="h2" sx={{ fontWeight: 700, mb: 1 }}>
            {data.courseCategories.length}
          </Typography>
          <Typography variant="body1">已创建课程类型</Typography>
        </Paper>
      </Box>

      {/* 课程类型列表 */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          课程类型列表
        </Typography>
        {data.courseCategories.length === 0 ? (
          <Typography color="textSecondary">暂无课程类型，请先添加。</Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
            }}
          >
            {data.courseCategories.map((category: CourseCategory) => (
              <Card key={category.id}>
                <CardContent
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="h6">{category.name}</Typography>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => {
                      deleteCourseCategory(category.id)
                      setStatusMessage(`课程类型 ${category.name} 已删除。`)
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  )
}
