import axios from 'axios'

// one axios instance that every page uses, so the server address is only set in this spot.
// VITE_API_URL comes from client/.env.local, and the fallback is the local server
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 10000,
})

// turns a failed request into a message we can put on the screen.
// a 413 means the request was bigger than the server's 1 MB limit, so say that in plain words.
// otherwise show the server's own message, or the "can't reach it" one if there was no reply at all
export function getError(error) {
  if (error.response?.status === 413) {
    return 'That is too large to save. Shorten the study material and try again.'
  }
  return error.response?.data?.message || 'Could not reach the server. Check that the backend is running and try again.'
}

export default api
