import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/api';

export const submitRequest = createAsyncThunk(
  'requests/submitRequest',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/requests', payload);
      return response.data.request;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchMyRequests = createAsyncThunk(
  'requests/fetchMyRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/requests/my');
      return response.data.requests;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchPendingRequests = createAsyncThunk(
  'requests/fetchPendingRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/requests/pending');
      return response.data.requests;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const requestSlice = createSlice({
  name: 'requests',
  initialState: {
    myRequests: [],
    pendingRequests: [],
    status: 'idle',
    error: null,
    lastCreatedRequest: null,
  },
  reducers: {
    clearRequestError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(submitRequest.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(submitRequest.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.lastCreatedRequest = action.payload;
        state.myRequests.unshift(action.payload);
      })
      .addCase(submitRequest.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchMyRequests.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyRequests.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.myRequests = action.payload;
      })
      .addCase(fetchMyRequests.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchPendingRequests.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPendingRequests.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.pendingRequests = action.payload;
      })
      .addCase(fetchPendingRequests.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { clearRequestError } = requestSlice.actions;
export default requestSlice.reducer;
