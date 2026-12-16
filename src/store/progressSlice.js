import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { skills } from '../data/roadmapData.js';
import { fetchUserProgress, updateUserProgress } from '../services/progressApi.js';

export const loadUserProgress = createAsyncThunk('progress/loadUserProgress', async (userId) => {
  if (!userId) {
    return { id: null, userId: null, completedSkillIds: [] };
  }
  return await fetchUserProgress(userId);
});

export const completeSkillAsync = createAsyncThunk(
  'progress/completeSkill',
  async (_skillId, { getState }) => {
    const { completedSkillIds, activeUserId, progressRecordId } = getState().progress;
    if (!activeUserId) {
      return completedSkillIds;
    }
    const updated = await updateUserProgress(progressRecordId, completedSkillIds, activeUserId);
    return Array.isArray(updated?.completedSkillIds) ? updated.completedSkillIds : completedSkillIds;
  },
  {
    condition: (skillId, { getState }) => {
      const { completedSkillIds } = getState().progress;
      return Object.hasOwn(skills, skillId) && !completedSkillIds.includes(skillId);
    },
  },
);

const progressSlice = createSlice({
  name: 'progress',
  initialState: {
    completedSkillIds: [],
    activeUserId: null,
    progressRecordId: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    skillCompleted(state, action) {
      const skillId = action.payload;
      if (Object.hasOwn(skills, skillId) && !state.completedSkillIds.includes(skillId)) {
        state.completedSkillIds.push(skillId);
      }
    },
    resetProgress(state) {
      state.completedSkillIds = [];
      state.activeUserId = null;
      state.progressRecordId = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUserProgress.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.completedSkillIds = [];
        state.activeUserId = action.meta.arg || null;
        state.progressRecordId = null;
      })
      .addCase(loadUserProgress.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.activeUserId = action.payload?.userId || null;
        state.progressRecordId = action.payload?.id || null;
        state.completedSkillIds = Array.isArray(action.payload?.completedSkillIds)
          ? action.payload.completedSkillIds.filter(
              (id) => typeof id === 'string' && Object.hasOwn(skills, id),
            )
          : [];
      })
      .addCase(loadUserProgress.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.error?.message || 'Failed to load user progress.';
      })
      .addCase(completeSkillAsync.pending, (state, action) => {
        const skillId = action.meta.arg;
        if (Object.hasOwn(skills, skillId) && !state.completedSkillIds.includes(skillId)) {
          state.completedSkillIds.push(skillId);
        }
      })
      .addCase(completeSkillAsync.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.completedSkillIds = action.payload;
        }
      });
  },
});

export const { skillCompleted, resetProgress } = progressSlice.actions;
export default progressSlice.reducer;
