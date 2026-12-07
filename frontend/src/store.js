import { configureStore } from '@reduxjs/toolkit'
import authReducer from './features/authSlice.js'

const store = configureStore({ 
  reducer: { auth: authReducer } 
})

store.subscribe(() => {
  const accessToken = store.getState().auth.accessToken
  if (accessToken) 
    localStorage.setItem('accessToken', accessToken)
  else 
    localStorage.removeItem('accessToken')
})

export default store
