import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Icon from '../components/icons/ImageIcon.jsx';
import { hosted } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import '../styles/login.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await login({ email, password });

      if (result.success && result.user) {
        const from = location.state?.from;
        navigate(from ? `${from.pathname}${from.search}${from.hash}` : '/dashboard', { replace: true });
      } else {
        setErrors(result.errors || { form: 'Authentication failed. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page section">
      <div className="container login-container">
        <div className="card login-card fade-up">
          <span className="eyebrow">
            <Icon name="lock" size={14} />
            Welcome back
          </span>
          <h2 className="login-title">Log in to DevTrack</h2>
          <p className="login-subtitle">
            Track your skills, projects, and XP in one place. Enter your email and password to access your personalized profile.
          </p>

          {hosted && (
            <p className="login-subtitle">
              Temporary demo. Use a test email and password. Accounts reset when the server sleeps.
            </p>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {errors.form && (
              <p className="login-error" style={{ marginBottom: '12px' }}>
                {errors.form}
              </p>
            )}

            <div>
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email || errors.form) setErrors((prev) => ({ ...prev, email: '', form: '' }));
                }}
                autoComplete="email"
              />
              {errors.email && (
                <p className="login-error" style={{ marginTop: '4px', marginBottom: 0 }}>
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password || errors.form) setErrors((prev) => ({ ...prev, password: '', form: '' }));
                }}
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="login-error" style={{ marginTop: '4px', marginBottom: 0 }}>
                  {errors.password}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Logging In...' : 'Log In'}
              <Icon name="arrowRight" size={15} />
            </button>
          </form>

          <p className="login-footnote">
            Don&apos;t have an account? <Link to="/signup" state={location.state} className="login-link">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
