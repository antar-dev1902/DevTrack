import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ContinueLearning from '../components/ContinueLearning.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import { useAuth } from '../context/AuthContext.js';
import { getProjectStatus } from '../data/projectsData.js';
import { selectProjects } from '../store/selectors.js';
import '../styles/projects.css';
import '../styles/dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const projects = useSelector(selectProjects);
  const inProgressProjects = projects.filter((project) => getProjectStatus(project) === 'In Progress');

  return (
    <div className="dashboard-page">
      <header className="container dashboard-header">
        <span className="eyebrow">Dashboard</span>
        <h1>Welcome back, {user.name}.</h1>
        <p>Continue your learning, track your progress, and work towards your next goal.</p>
      </header>
      <ContinueLearning />

      <section className="container dashboard-projects" aria-labelledby="dashboard-projects-title">
        <div className="dashboard-projects-header">
          <h2 id="dashboard-projects-title">In-progress projects</h2>
          <Link to="/projects" className="btn btn-secondary btn-small">View all projects</Link>
        </div>

        {inProgressProjects.length > 0 ? (
          <div className="projects-grid">
            {inProgressProjects.slice(0, 3).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <h3>No projects in progress yet</h3>
            <p>Complete the first task in a project to see it here.</p>
            <Link to="/projects" className="btn btn-primary btn-small">Browse projects</Link>
          </div>
        )}
      </section>
    </div>
  );
}
