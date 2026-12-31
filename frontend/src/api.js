import axios from 'axios'
import store from './store.js'
import { clearAccessToken, setAccessToken } from './features/authSlice.js'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
})

let refreshRequest

function refreshAccessToken() {
  if (!refreshRequest) {
    refreshRequest = api.post('/api/auth/refresh')
      .then(({ data }) => {
        store.dispatch(setAccessToken(data.accessToken))
        return data.accessToken
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          store.dispatch(clearAccessToken())
        }
        throw error
      })
      .finally(() => {
        refreshRequest = null
      })
  }
  return refreshRequest
}

function sendProtectedRequest(url, config, accessToken) {
  return api.request({
    ...config,
    url,
    headers: {
      ...config.headers,
      Authorization: `Bearer ${accessToken}`,
    },
  })
}

export async function protectedRequest(url, config = {}) {
  const accessToken = store.getState().auth.accessToken
  if (!accessToken) {
    throw new Error('Authentication required.')
  }

  try {
    return await sendProtectedRequest(url, config, accessToken)
  } catch (error) {
    if (error.response?.status !== 401) {
      throw error
    }

    const currentToken = store.getState().auth.accessToken
    if (!currentToken) {
      throw error
    }

    const nextToken = currentToken === accessToken
      ? await refreshAccessToken()
      : currentToken

    try {
      return await sendProtectedRequest(url, config, nextToken)
    } catch (retryError) {
      if (retryError.response?.status === 401) {
        store.dispatch(clearAccessToken())
      }
      throw retryError
    }
  }
}
