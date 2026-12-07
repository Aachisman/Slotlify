import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Remove whatever a test rendered, and any saved token, before the next test.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
