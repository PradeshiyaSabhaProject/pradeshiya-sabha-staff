import { BrowserRouter, HashRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { SidebarProvider } from './context/SidebarContext'
import { LeaveProvider } from './context/LeaveContext'
import { KpiProvider } from './context/KpiContext'
import { FinanceProvider } from './features/context/FinanceContext'
import AppRoutes from './routes/AppRoutes'
import './App.css'

const isElectron =
  Boolean(window.electronAPI?.isElectron) ||
  window.location.protocol === 'file:'

const Router = isElectron ? HashRouter : BrowserRouter

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SidebarProvider>
          <LeaveProvider>
            <KpiProvider>
              <FinanceProvider>
                <Router>
                  <AppRoutes />
                </Router>
              </FinanceProvider>
            </KpiProvider>
          </LeaveProvider>
        </SidebarProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
