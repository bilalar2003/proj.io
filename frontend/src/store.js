import { configureStore, createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: { accessToken: null },
  reducers: {
    setAccessToken: (state, action) => {
      state.accessToken = action.payload
    },
    clearAccessToken: (state) => {
      state.accessToken = null
    },
  },
})

export const { setAccessToken, clearAccessToken } = authSlice.actions
export default configureStore({ reducer: { auth: authSlice.reducer } })
