import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
})

export function protectedRequest(url, config = {}) {
  const accessToken = window.localStorage.getItem('accessToken')
  if (!accessToken) return Promise.reject(new Error('Authentication required.'))

  return api.request({
    ...config,
    url,
    headers: {
      ...config.headers,
      Authorization: `Bearer ${accessToken}`,
    },
  })
}
