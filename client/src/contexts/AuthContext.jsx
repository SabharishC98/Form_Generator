import {createContext, useContext, useEffect, useState} from 'react'
import {api} from '../lib/api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'formforge-token'

export function AuthProvider({children}) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const bootstrap = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const data = await api.me(token)
        if (active) setUser(data.user)
      } catch {
        if (active) {
          setToken('')
          localStorage.removeItem(TOKEN_KEY)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    bootstrap()
    return () => { active = false }
  }, [token])

  const signup = async (name, email, password) => {
    const data = await api.signup({name, email, password})
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const login = async (email, password) => {
    const data = await api.login({email, password})
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{token, user, loading, signup, login, logout}}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
