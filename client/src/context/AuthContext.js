import { createContext } from 'react'

// The "box" that holds the logged-in user. Filled by <AuthProvider>, read with useAuth().
export const AuthContext = createContext(null)
