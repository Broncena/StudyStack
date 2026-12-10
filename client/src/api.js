import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
})

export function getError(error) {
  return error.response?.data?.message || 'Could not reach the server. Check that the backend is running and try again.'
}

export default api
