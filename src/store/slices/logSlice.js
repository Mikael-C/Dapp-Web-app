import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/api';

export const fetchRecentLogs = createAsyncThunk(
  'logs/fetchRecentLogs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/logs/recent');
      return response.data.logs || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const logSlice = createSlice({
  name: 'logs',
  initialState: {
    logs: [],
    status: 'idle',
    error: null,
  },
  reducers: {
    clearLogError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchRecentLogs.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchRecentLogs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.logs = action.payload;
      })
      .addCase(fetchRecentLogs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { clearLogError } = logSlice.actions;
export default logSlice.reducer;
