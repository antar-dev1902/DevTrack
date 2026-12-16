import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';
import { apiClient, hosted } from '../services/api.js';
import { resetProgress } from './progressSlice.js';
import initialProjects from '../data/projectsData.js';
import {
  fetchProjects,
  createProject,
  patchProject,
  deleteProject,
} from '../services/projectsApi.js';

export const loadProjects = createAsyncThunk('projects/loadProjects', async (userId) => {
  // Render isolates projects by session. Local JSON Server has a shared /projects list.
  if (!hosted && userId) {
    const [progress] = await apiClient.get('/progress?userId=' + encodeURIComponent(userId));
    if (Array.isArray(progress?.projects)) {
      return { items: progress.projects, localProgressId: progress.id };
    }
  }
  // Older local accounts keep their existing projects.
  return { items: await fetchProjects(), localProgressId: null };
});

function saveLocalProjects(state, projects) {
  return apiClient.patch('/progress/' + encodeURIComponent(state.localProgressId), { projects });
}

async function saveProjectChanges(state, id, changes) {
  if (!state.localProgressId) return patchProject(id, changes);
  const project = state.items.find((item) => item.id === id);
  const updated = { ...project, ...changes };
  await saveLocalProjects(state, state.items.map((item) => item.id === id ? updated : item));
  return updated;
}

export const createProjectAsync = createAsyncThunk('projects/createProject', async (projectData, { getState }) => {
  const newProject = { ...projectData, id: `p-${nanoid()}` };
  const state = getState().projects;
  if (!state.localProgressId) return createProject(newProject);
  await saveLocalProjects(state, [...state.items, newProject]);
  return newProject;
});

export const updateProjectAsync = createAsyncThunk(
  'projects/updateProject',
  async ({ id, changes }, { getState }) => {
    return saveProjectChanges(getState().projects, id, changes);
  },
);

export const deleteProjectAsync = createAsyncThunk('projects/deleteProject', async (id, { getState }) => {
  const state = getState().projects;
  if (state.localProgressId) {
    await saveLocalProjects(state, state.items.filter((item) => item.id !== id));
  } else {
    await deleteProject(id);
  }
  return id;
});

export const toggleProjectTaskAsync = createAsyncThunk(
  'projects/toggleProjectTask',
  async ({ projectId, taskId }, { getState }) => {
    const project = getState().projects.items.find((item) => item.id === projectId);
    if (!project) throw new Error('Project not found');
    const updatedTasks = project.tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task,
    );
    return saveProjectChanges(getState().projects, projectId, { tasks: updatedTasks });
  },
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState: { items: initialProjects, status: 'idle', error: null },
  reducers: {
    projectAdded: {
      prepare(project) {
        return { payload: { ...project, id: `p-${nanoid()}` } };
      },
      reducer(state, action) {
        state.items.push(action.payload);
      },
    },
    projectUpdated(state, action) {
      const { id, changes } = action.payload;
      const project = state.items.find((item) => item.id === id);
      if (project) Object.assign(project, changes, { id });
    },
    projectDeleted(state, action) {
      state.items = state.items.filter((project) => project.id !== action.payload);
    },
    projectTaskToggled(state, action) {
      const { projectId, taskId } = action.payload;
      const project = state.items.find((item) => item.id === projectId);
      const task = project?.tasks.find((item) => item.id === taskId);
      if (task) task.completed = !task.completed;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetProgress, () => ({ items: initialProjects, status: 'idle', error: null }))
      .addCase(loadProjects.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadProjects.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.localProgressId = action.payload.localProgressId;
        if (Array.isArray(action.payload.items)) {
          state.items = action.payload.items;
        }
      })
      .addCase(loadProjects.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.error?.message || 'Failed to load projects.';
      })
      .addCase(createProjectAsync.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(createProjectAsync.rejected, (state, action) => {
        state.error = action.error?.message || 'Failed to create project.';
      })
      .addCase(updateProjectAsync.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        state.error = null;
      })
      .addCase(updateProjectAsync.rejected, (state, action) => {
        state.error = action.error?.message || 'Failed to update project.';
      })
      .addCase(deleteProjectAsync.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteProjectAsync.rejected, (state, action) => {
        state.error = action.error?.message || 'Failed to delete project.';
      })
      .addCase(toggleProjectTaskAsync.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        state.error = null;
      })
      .addCase(toggleProjectTaskAsync.rejected, (state, action) => {
        state.error = action.error?.message || 'Failed to update task.';
      });
  },
});

export const { projectAdded, projectUpdated, projectDeleted, projectTaskToggled } = projectsSlice.actions;
export default projectsSlice.reducer;
