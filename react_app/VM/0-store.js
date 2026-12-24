import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './0-store-features/counter/counterSlice.js';
import userReducer from './0-store-features/user/userSlice.js'



export const store = configureStore({
  reducer: counterReducer,
  user: userReducer,
})

