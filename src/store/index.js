import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import requestReducer from './slices/requestSlice';
import logReducer from './slices/logSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    requests: requestReducer,
    logs: logReducer,
  },
});

export default store;
