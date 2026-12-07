import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { tokenStorage } from '../api/client.js'
import { getMe, loginUser, registerUser } from '../api/auth.js'

// Wraps the app and shares the logged-in user with every component inside it.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // True while we check a saved token on first load, so pages don't flash "logged out".
  const [checking, setChecking] = useState(() => Boolean(tokenStorage.get()))

  // On first load: if a token was saved, ask the server who it belongs to.
  useEffect(() => {
    if (!tokenStorage.get()) return

    getMe()
      .then((data) => setUser(data.user))
      .catch(() => tokenStorage.clear())
      .finally(() => setChecking(false))
  }, [])

  // If any request finds the session has expired, log out here too.
  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  async function login(email, password) {
    const data = await loginUser(email, password)
    tokenStorage.set(data.token)
    setUser(data.user)
    return data.user
  }

  async function register(details) {
    const data = await registerUser(details)
    tokenStorage.set(data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    tokenStorage.clear()
    setUser(null)
  }

  const value = {
    user,
    checking,
    isLoggedIn: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
