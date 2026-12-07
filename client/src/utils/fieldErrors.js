// The API sends validation errors as one string:
//   "email: must be a valid email; password: must be at least 8 characters"
// This turns it into { email: "must be a valid email", password: "..." }
// so each message can be shown under its own input.
export function parseFieldErrors(message = '') {
  const errors = {}
  for (const part of message.split('; ')) {
    const match = part.match(/^([\w.]+): (.+)$/)
    if (match) errors[match[1]] = match[2]
  }
  return errors
}
