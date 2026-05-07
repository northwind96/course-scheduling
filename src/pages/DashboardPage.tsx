import { Box, Card, CardContent, Paper, Stack, Typography } from '@mui/material'
import { useSchedule } from '../ScheduleContext'

export function DashboardPage() {
  const { data } = useSchedule()

  const statItems = [
    { label: '老师', value: data.teachers.length },
    { label: '教室', value: data.classrooms.length },
    { label: '学生', value: data.students.length },
    { label: '课程', value: data.courses.length },
    { label: '课程类型', value: data.courseCategories.length },
  ]

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            排课助手仪表板
          </Typography>
          <Typography variant="body1" color="text.secondary">
            在一个桌面应用里统一管理老师、教室、学生和课程安排，数据默认保存在本地。
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
            gap: 2,
          }}
        >
          {statItems.map((item) => (
            <Card
              key={item.label}
              sx={{
                background: 'linear-gradient(135deg, rgba(21,101,192,0.10) 0%, rgba(46,125,50,0.08) 100%)',
              }}
            >
              <CardContent>
                <Typography variant="overline" color="text.secondary">
                  {item.label}
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
            gap: 2,
          }}
        >
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              快速开始
            </Typography>
            <Stack component="ol" spacing={1.25} sx={{ pl: 2.5, m: 0, color: 'text.secondary' }}>
              <Typography component="li">先到课程类型页录入可用的教学科目（如：语文、数学、英语）。</Typography>
              <Typography component="li">再到老师管理页录入老师姓名和占用时段。</Typography>
              <Typography component="li">然后到教室管理页补全可用教室和占用时段。</Typography>
              <Typography component="li">如有需要，在学生管理页录入学生和已有时间冲突。</Typography>
              <Typography component="li">最后在课程排课页通过日历选择时间并完成排课。</Typography>
            </Stack>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              核心能力
            </Typography>
            <Stack component="ul" spacing={1.25} sx={{ pl: 2.5, m: 0, color: 'text.secondary' }}>
              <Typography component="li">支持 1 对 1 与 1 对多两种授课模式。</Typography>
              <Typography component="li">自动检测老师、教室、学生和已有课程的时间冲突。</Typography>
              <Typography component="li">提供月、周、日、议程多视角日历。</Typography>
              <Typography component="li">本地文件自动持久化，离线也能使用。</Typography>
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </Box>
  )
}
