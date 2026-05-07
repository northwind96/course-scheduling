import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material'
import './index.css'
import App from './App.tsx'
import { ScheduleProvider } from './ScheduleContext.tsx'
import { appTheme } from './theme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          '#root': {
            width: '100%',
            height: '100vh',
          },
        }}
      />
      <BrowserRouter>
        <ScheduleProvider>
          <App />
        </ScheduleProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
