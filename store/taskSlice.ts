import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task, TaskStats, TaskFilters, CreateTaskPayload, UpdateTaskPayload, PaginationMeta } from '@/src/types';
import apiClient from '@/lib/apiClient';
import { extractError } from './authSlice';


interface TaskState {
  tasks: Task[];
  stats: TaskStats | null;
  pagination: PaginationMeta | null;
  filters: TaskFilters;
  isLoading: boolean;
  isStatsLoading: boolean;
  error: string | null;
}

export const DEFAULT_FILTERS: TaskFilters = {
  page: 1,
  limit: 10,
  status: '',
  priority: '',
  search: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const initialState: TaskState = {
  tasks: [],
  stats: null,
  pagination: null,
  filters: DEFAULT_FILTERS,
  isLoading: false,
  isStatsLoading: false,
  error: null,
};

const buildParams = (filters: TaskFilters): string => {
  const p = new URLSearchParams();
  if (filters.page)      p.append('page',      String(filters.page));
  if (filters.limit)     p.append('limit',     String(filters.limit));
  if (filters.status)    p.append('status',    filters.status);
  if (filters.priority)  p.append('priority',  filters.priority);
  if (filters.search)    p.append('search',    filters.search);
  if (filters.sortBy)    p.append('sortBy',    filters.sortBy);
  if (filters.sortOrder) p.append('sortOrder', filters.sortOrder);
  return p.toString();
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (filters: TaskFilters, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`/tasks?${buildParams(filters)}`);
      return { tasks: data.data.tasks as Task[], pagination: data.pagination as PaginationMeta };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const fetchStats = createAsyncThunk(
  'tasks/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get('/tasks/stats');
      return data.data.stats as TaskStats;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (payload: CreateTaskPayload, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post('/tasks', payload);
      return data.data.task as Task;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({ id, payload }: { id: string; payload: UpdateTaskPayload }, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.patch(`/tasks/${id}`, payload);
      return data.data.task as Task;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/tasks/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const toggleTask = createAsyncThunk(
  'tasks/toggleTask',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.patch(`/tasks/${id}/toggle`);
      return data.data.task as Task;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<TaskFilters>>) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
    },
    resetFilters: (state) => {
      state.filters = DEFAULT_FILTERS;
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // fetchTasks
    builder
      .addCase(fetchTasks.pending,    (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled,  (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload.tasks;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTasks.rejected,   (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // fetchStats
    builder
      .addCase(fetchStats.pending,   (state) => { state.isStatsLoading = true; })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.isStatsLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchStats.rejected,  (state) => { state.isStatsLoading = false; });

    // createTask — component re-fetches after creation
    builder
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // updateTask — optimistic update
    builder.addCase(updateTask.fulfilled, (state, action) => {
      state.tasks = state.tasks.map((t) =>
        t.id === action.payload.id ? action.payload : t
      );
    });

    // deleteTask — remove from list
    builder.addCase(deleteTask.fulfilled, (state, action) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    });

    // toggleTask — optimistic update
    builder.addCase(toggleTask.fulfilled, (state, action) => {
      state.tasks = state.tasks.map((t) =>
        t.id === action.payload.id ? action.payload : t
      );
    });
  },
});

export const { setFilters, resetFilters, clearError } = taskSlice.actions;
export default taskSlice.reducer;
