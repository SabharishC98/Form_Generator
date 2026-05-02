import {Link, Navigate, Route, Routes, useLocation} from 'react-router-dom'
import {useAuth} from './contexts/AuthContext'
import {useTheme} from './contexts/ThemeContext'
import BuilderPage from './pages/BuilderPage'
import DashboardPage from './pages/DashboardPage'
import PublicFormPage from './pages/PublicFormPage'
import AuthPage from './pages/AuthPage'
import LandingPage from './pages/LandingPage'

function ThemeToggle() {
  const {theme, toggleTheme} = useTheme()
  return (
    <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  )
}

function ProtectedRoute({children}) {
  const {token, loading} = useAuth()
  const location = useLocation()
  if (loading) return <div className="page loading-page"><div className="spinner" /></div>
  if (!token) return <Navigate to="/auth" state={{from: location.pathname}} replace />
  return children
}

export default function App() {
  const {token, user, logout} = useAuth()
  const location = useLocation()

  const hideNav = location.pathname.startsWith('/forms/')

  return (
    <>
      {!hideNav && (
        <nav className="topbar">
          <Link to={token ? '/workspace' : '/'} className="topbar-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">FormForge</span>
            <span className="logo-badge">AI</span>
          </Link>
          <div className="topbar-actions">
            <ThemeToggle />
            {token ? (
              <>
                <Link to="/workspace" className="topbar-link">Workspace</Link>
                <span className="topbar-user">{user?.name || 'Creator'}</span>
                <button className="topbar-btn logout-btn" onClick={logout}>Log out</button>
              </>
            ) : (
              <Link to="/auth" className="topbar-btn">Sign in</Link>
            )}
          </div>
        </nav>
      )}

      <Routes>
        <Route path="/" element={token ? <Navigate to="/workspace" replace /> : <LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/workspace" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
        <Route path="/dashboard/:id" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/forms/:slug" element={<PublicFormPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <div className="app-watermark">FormForge AI</div>
    </>
  )
}
