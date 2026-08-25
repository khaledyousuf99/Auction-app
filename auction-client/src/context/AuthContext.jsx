import { createContext, useContext, useState } from 'react'
import { api } from '../api/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('auctionUser')
    return saved ? JSON.parse(saved) : null
  })

  function saveUser(data) {
    setUser(data)
    localStorage.setItem('auctionUser', JSON.stringify(data))
  }

  async function login(email, password) {
    const data = await api.login({ email, password })
    saveUser(data)
    return data
  }

  async function register(userName, email, password) {
    const data = await api.register({ userName, email, password })
    saveUser(data)
    return data
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('auctionUser')
  }

  const value = {
    user,
    token: user?.token,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'Admin',
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
