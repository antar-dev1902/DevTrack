import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';
import initialProjects from '../data/projectsData.js';
import {
  fetchProjects,
  createProject,
  patchProject,
  deleteProject,
} from '../services/projectsApi.js';

export const loadProjects = createAsyncThunk('projects/loadProjects', async () => {
  return await fetchProjects();
});

export const createProjectAsync = createAsyncThunk('projects/createProject', async (projectData) => {
  const newProject = { ...projectData, id: `p-${nanoid()}` };
  return await createProject(newProject);
});

export const updateProjectAsync = createAsyncThunk(
  'projects/updateProject',
  async ({ id, changes }) => {
    return await patchProject(id, changes);
  },
);

export const deleteProjectAsync = createAsyncThunk('projects/deleteProject', async (id) => {
  await deleteProject(id);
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
    return await patchProject(projectId, { tasks: updatedTasks });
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
      .addCase(loadProjects.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadProjects.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (Array.isArray(action.payload)) {
          state.items = action.payload;
        }
      })
      .addCase(loadProjects.rejected, (state, action) => {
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
