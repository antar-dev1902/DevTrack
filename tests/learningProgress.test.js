import { configureStore } from '@reduxjs/toolkit';
import { todayDate, validateLearningGoal } from '../src/context/learningPreferences.js';
import progressReducer, { completeSkillAsync } from '../src/store/progressSlice.js';
import projectsReducer, { projectTaskToggled } from '../src/store/projectsSlice.js';
import { selectCompletedProjectsCount, selectTotalXp } from '../src/store/selectors.js';

let store;

beforeEach(() => {
  store = configureStore({
    reducer: {
      progress: progressReducer,
      projects: projectsReducer,
    },
  });
});

describe('Dashboard XP', () => {
  test('a new account has zero XP and no project tasks checked', () => {
    const state = store.getState();
    expect(state.projects.items.length).toBeGreaterThan(0);
    for (const project of state.projects.items) {
      expect(project.tasks.some((task) => task.completed)).toBe(false);
    }
    expect(selectCompletedProjectsCount(state)).toBe(0);
    expect(selectTotalXp(state)).toBe(0);
  });

  test('only finishing the last task earns 100 project XP', () => {
    const project = store.getState().projects.items[0];
    for (const task of project.tasks) {
      expect(selectTotalXp(store.getState())).toBe(0);
      store.dispatch(projectTaskToggled({ projectId: project.id, taskId: task.id }));
    }
    expect(selectCompletedProjectsCount(store.getState())).toBe(1);
    expect(selectTotalXp(store.getState())).toBe(100);
  });
});

test('completing the same skill twice adds it only once', async () => {
  await store.dispatch(completeSkillAsync('fe-html'));
  await store.dispatch(completeSkillAsync('fe-html'));

  expect(store.getState().progress.completedSkillIds).toEqual(['fe-html']);
});

describe('Learning goal validation', () => {
  test('an empty target date gives a validation error', () => {
    const goal = { skillId: 'fe-html', targetDate: '' };
    const errors = validateLearningGoal(goal);

    expect(errors.targetDate).toBe('Choose a target date.');
  });

  test('an empty skill gives a validation error', () => {
    const goal = { skillId: '', targetDate: todayDate() };
    const errors = validateLearningGoal(goal);

    expect(errors.skillId).toBe('Choose a skill for your goal.');
  });
});
