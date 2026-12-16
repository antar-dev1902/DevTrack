import { nanoid } from '@reduxjs/toolkit';
import initialProjects from '../data/projectsData.js';
import { skills } from '../data/roadmapData.js';
import { selectTotalXp } from './selectors.js';

export function getBrowserStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readJson(storage, key) {
  try {
    const value = storage?.getItem(key);
    return value == null ? undefined : JSON.parse(value);
  } catch {
    return undefined;
  }
}

function restoreProjects(value) {
  if (!Array.isArray(value)) return structuredClone(initialProjects);

  const projectIds = new Set();
  return value.filter((project) => project && typeof project === 'object' && typeof project.name === 'string').map((project) => {
    let id = project.id;
    if (typeof id !== 'string' || !id || projectIds.has(id)) id = `p-${nanoid()}`;
    projectIds.add(id);

    const taskIds = new Set();
    const tasks = (Array.isArray(project.tasks) ? project.tasks : [])
      .filter((task) => task && typeof task.label === 'string')
      .map((task) => {
        let taskId = task.id;
        if (typeof taskId !== 'string' || !taskId || taskIds.has(taskId)) taskId = `task-${nanoid()}`;
        taskIds.add(taskId);
        return { ...task, id: taskId, completed: task.completed === true };
      });

    return {
      ...project,
      id,
      description: typeof project.description === 'string' ? project.description : '',
      technologies: Array.isArray(project.technologies) ? project.technologies.filter((item) => typeof item === 'string') : [],
      learningObjective: typeof project.learningObjective === 'string' ? project.learningObjective : '',
      nextStep: typeof project.nextStep === 'string' ? project.nextStep : '',
      tasks,
    };
  });
}

function getActiveUserId(storage) {
  const currentUser = readJson(storage, 'devtrack_current_user');
  return currentUser && typeof currentUser.id === 'string' ? currentUser.id : null;
}

export function restoreState(storage) {
  const activeUserId = getActiveUserId(storage);
  const savedSkills = activeUserId ? readJson(storage, `devtrack_skills_${activeUserId}`) : null;
  const completedSkillIds = Array.isArray(savedSkills)
    ? [...new Set(savedSkills.filter((id) => typeof id === 'string' && Object.hasOwn(skills, id)))]
    : [];

  return {
    progress: {
      completedSkillIds,
      activeUserId,
      progressRecordId: activeUserId ? `prog-${activeUserId}` : null,
      status: 'idle',
      error: null,
    },
    projects: { items: restoreProjects(activeUserId && readJson(storage, 'devtrack_projects_' + activeUserId)), status: 'idle', error: null },
  };
}

export function persistState(state, storage) {
  if (!storage) return;
  try {
    const activeUserId = state.progress.activeUserId;
    if (activeUserId) {
      storage.setItem(`devtrack_skills_${activeUserId}`, JSON.stringify(state.progress.completedSkillIds));
      storage.setItem(`devtrack_xp_${activeUserId}`, JSON.stringify(selectTotalXp(state)));
      storage.setItem('devtrack_projects_' + activeUserId, JSON.stringify(state.projects.items));
    }
    storage.setItem('devtrack_data_version', '3');
  } catch {
    // Progress still works in memory when browser storage is unavailable.
  }
}
