import { useEffect, useState } from 'react'
import {
  Alert,
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Snackbar,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useSchedule } from './ScheduleContext'

const drawerWidth = 280

const navItems = [
  { path: '/', label: '仪表板' },
  { path: '/teachers', label: '老师管理' },
  { path: '/classrooms', label: '教室管理' },
  { path: '/students', label: '学生管理' },
  { path: '/course-types', label: '课程类型' },
  { path: '/courses', label: '课程排课' },
]

const pageTitles: Record<string, string> = {
  '/': '排课总览',
  '/teachers': '老师管理',
  '/classrooms': '教室管理',
  '/students': '学生管理',
  '/course-types': '课程类型管理',
  '/courses': '课程排课',
}

function getAlertSeverity(message: string): 'success' | 'warning' | 'info' {
  if (/成功|已添加|已保存|已删除|已录入/.test(message)) {
    return 'success'
  }

  if (/冲突|不能为空|必须|请选择|无效|不存在|不支持/.test(message)) {
    return 'warning'
  }

  return 'info'
}

export function Layout() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const { statusMessage } = useSchedule()
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  useEffect(() => {
    setSidebarOpen(!isMobile)
  }, [isMobile])

  useEffect(() => {
    if (!statusMessage || statusMessage === '数据已就绪。') {
      return
    }

    setSnackbarMessage(statusMessage)
    setSnackbarOpen(true)
  }, [statusMessage])

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,247,251,0.98) 100%)',
      }}
    >
      <Box sx={{ px: 2.5, py: 2 }}>
        <Typography variant="h6" sx={{ color: 'text.primary' }}>
          排课助手
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Course Scheduling Assistant
        </Typography>
      </Box>
      <Divider />
      <List sx={{ px: 1.5, py: 1.5 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={item.path}
            selected={isActive(item.path)}
            onClick={() => {
              if (isMobile) {
                setSidebarOpen(false)
              }
            }}
            sx={{
              mb: 0.75,
              borderRadius: 2,
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              },
            }}
          >
            <ListItemText
              primary={<Typography sx={{ fontWeight: 700 }}>{item.label}</Typography>}
            />
          </ListItemButton>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(244, 247, 251, 0.85)',
          borderBottom: '1px solid rgba(18, 40, 72, 0.08)',
          width: { md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : '100%' },
          ml: { md: sidebarOpen ? `${drawerWidth}px` : 0 },
          transition: theme.transitions.create(['width', 'margin'], {
            duration: theme.transitions.duration.standard,
          }),
        }}
      >
        <Toolbar sx={{ minHeight: 72, gap: 1.5 }}>
          <IconButton color="primary" onClick={() => setSidebarOpen((prev) => !prev)} edge="start">
            ☰
          </IconButton>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" noWrap>
              {pageTitles[location.pathname] ?? '排课助手'}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              本地优先、离线可用的桌面排课系统
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: sidebarOpen ? drawerWidth : 0 }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid rgba(18, 40, 72, 0.08)',
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : '100%' },
          transition: theme.transitions.create(['width'], {
            duration: theme.transitions.duration.standard,
          }),
        }}
      >
        <Toolbar sx={{ minHeight: 72 }} />
        <Box
          sx={{
            minHeight: 'calc(100vh - 72px)',
            background:
              'radial-gradient(circle at 12% 18%, rgba(21, 101, 192, 0.12), transparent 24%), radial-gradient(circle at 88% 12%, rgba(46, 125, 50, 0.12), transparent 22%), linear-gradient(180deg, #f4f7fb 0%, #eef3f7 100%)',
          }}
        >
          <Outlet />
        </Box>
      </Box>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2600}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        onClose={(_, reason) => {
          if (reason !== 'clickaway') {
            setSnackbarOpen(false)
          }
        }}
      >
        <Alert
          elevation={4}
          variant="filled"
          severity={getAlertSeverity(snackbarMessage)}
          onClose={() => setSnackbarOpen(false)}
          sx={{ minWidth: 260 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}
