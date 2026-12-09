import ContinueLearning from '../components/ContinueLearning.jsx';
import { useAuth } from '../context/AuthContext.js';
import '../styles/dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <header className="container dashboard-header">
        <span className="eyebrow">Dashboard</span>
        <h1>Welcome back, {user.name}.</h1>
        <p>Continue your learning, track your progress, and work towards your next goal.</p>
      </header>
      <ContinueLearning />
    </div>
  );
}
