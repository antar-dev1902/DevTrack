import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import LearnRoadmap from '../src/pages/LearnRoadmap.jsx';
import ContinueLearning from '../src/components/ContinueLearning.jsx';
import LearningPreferencesProvider from '../src/context/LearningPreferencesProvider.jsx';
import progressReducer from '../src/store/progressSlice.js';
import projectsReducer, { projectTaskToggled } from '../src/store/projectsSlice.js';
import { selectCompletedProjectsCount, selectTotalXp } from '../src/store/selectors.js';

let store;
const targetDate = `${new Date().getFullYear() + 1}-01-01`;

beforeEach(() => {
  localStorage.clear();
  store = configureStore({
    reducer: {
      progress: progressReducer,
      projects: projectsReducer,
    },
  });
});

// Show a component with the same providers it uses in the app.
function renderPage(page, route = '/skills') {
  return render(
    <Provider store={store}>
      <LearningPreferencesProvider>
        <MemoryRouter initialEntries={[route]}>{page}</MemoryRouter>
      </LearningPreferencesProvider>
    </Provider>
  );
}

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

describe('Skills page', () => {
  test('selecting Backend displays its skills', () => {
    // Show the Skills page.
    renderPage(<LearnRoadmap />);

    // Click Backend.
    fireEvent.click(screen.getByText('Backend'));

    // Check the displayed path and skill.
    expect(screen.getByRole('heading', { name: 'Backend Developer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Programming Fundamentals' })).toBeInTheDocument();
  });

  test('clicking React displays its details', () => {
    renderPage(<LearnRoadmap />);

    fireEvent.click(screen.getByRole('button', { name: 'React' }));

    expect(screen.getByRole('heading', { name: 'React' })).toBeInTheDocument();
    expect(screen.getByText('Component-driven UI with state, props, and hooks.')).toBeInTheDocument();
    expect(screen.getByText('react.dev docs')).toBeInTheDocument();
  });

  test('marking a skill complete updates progress and XP', () => {
    renderPage(<LearnRoadmap />);

    fireEvent.click(screen.getByText('Mark Skill Complete'));

    expect(screen.getByText('Skill completed')).toBeInTheDocument();
    expect(screen.getByText('17%')).toBeInTheDocument();
    expect(screen.getByText('50 XP earned')).toBeInTheDocument();
    expect(screen.queryByText('Mark Skill Complete')).not.toBeInTheDocument();
  });

  test('a skill link opens the requested skill', () => {
    renderPage(<LearnRoadmap />, '/skills?skill=fe-react');

    expect(screen.getByRole('heading', { name: 'React' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Learning goals', () => {
  test('shows an error when the date is empty', () => {
    renderPage(<ContinueLearning />);

    fireEvent.click(screen.getByText('Set learning goal'));
    fireEvent.click(screen.getByText('Save goal'));

    expect(screen.getByText('Choose a target date.')).toBeInTheDocument();
    expect(screen.getByText('Save goal')).toBeInTheDocument();
  });

  test('shows an error when no skill is selected', () => {
    renderPage(<ContinueLearning />);

    fireEvent.click(screen.getByText('Set learning goal'));
    fireEvent.change(screen.getByLabelText('Skill'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Target date'), { target: { value: targetDate } });
    fireEvent.click(screen.getByText('Save goal'));

    expect(screen.getByText('Choose a skill for your goal.')).toBeInTheDocument();
  });

  test('shows an error when the date is in the past', () => {
    renderPage(<ContinueLearning />);

    fireEvent.click(screen.getByText('Set learning goal'));
    fireEvent.change(screen.getByLabelText('Target date'), { target: { value: '2000-01-01' } });
    fireEvent.click(screen.getByText('Save goal'));

    expect(screen.getByText('Choose today or a future date.')).toBeInTheDocument();
    expect(screen.getByText('Save goal')).toBeInTheDocument();
  });

  test('saving a goal also updates the learning path through Context', () => {
    renderPage(<ContinueLearning />);

    fireEvent.click(screen.getByText('Set learning goal'));
    fireEvent.change(screen.getByLabelText('Skill'), { target: { value: 'be-apis' } });
    fireEvent.change(screen.getByLabelText('Target date'), { target: { value: targetDate } });
    fireEvent.click(screen.getByText('Save goal'));

    // The goal card shows the skill we saved.
    expect(screen.getByRole('link', { name: 'REST APIs' })).toBeInTheDocument();
    // Context also updates the separate learning-path heading.
    expect(screen.getByRole('heading', { name: 'Backend Developer' })).toBeInTheDocument();
    expect(screen.getByText('Edit goal')).toBeInTheDocument();
  });

  test('clearing a goal shows the empty goal section again', () => {
    renderPage(<ContinueLearning />);

    fireEvent.click(screen.getByText('Set learning goal'));
    fireEvent.change(screen.getByLabelText('Target date'), { target: { value: targetDate } });
    fireEvent.click(screen.getByText('Save goal'));
    fireEvent.click(screen.getByText('Clear goal'));

    expect(screen.getByText('Set learning goal')).toBeInTheDocument();
    expect(screen.queryByText('Edit goal')).not.toBeInTheDocument();
  });
});
