import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Icon from '../components/icons/ImageIcon.jsx';
import hackathonsData from '../data/hackathonsData.js';
import { fetchHackathonById } from '../services/hackathonsApi.js';
import { daysRemaining, getHackathonStatus } from '../utils/hackathonUtils.js';
import '../styles/hackerHub.css';

export default function HackathonDetails() {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(() => hackathonsData.find((h) => h.id === id) || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchHackathonById(id)
      .then((data) => {
        if (active && data) setHackathon(data);
      })
      .catch(() => {
        if (active) {
          setHackathon((prev) => prev || hackathonsData.find((h) => h.id === id) || null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading && !hackathon) {
    return (
      <div className="container section">
        <div className="empty-state card">
          <p>Loading hackathon details...</p>
        </div>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="container section">
        <div className="empty-state card">
          <Icon name="search" size={22} />
          <p>This hackathon couldn't be found.</p>
          <Link to="/hackerhub" className="btn btn-secondary btn-small">Back to HackerHub</Link>
        </div>
      </div>
    );
  }

  const days = daysRemaining(hackathon.deadline);
  const status = getHackathonStatus(hackathon);
  const isClosed = status === 'expired' || (days !== null && days < 0);

  let countdownLabel = 'Closed';
  if (status === 'unverified') {
    countdownLabel = 'Date unverified';
  } else if (days !== null) {
    if (days > 0) {
      countdownLabel = `${days} day${days === 1 ? '' : 's'} remaining`;
    } else if (days === 0) {
      countdownLabel = 'Closes today';
    } else {
      countdownLabel = 'Closed';
    }
  }

  return (
    <div className="hackathon-details-page section">
      <div className="container">
        <Link to="/hackerhub" className="back-link">
          <Icon name="arrowRight" size={14} className="back-link-icon" />
          Back to HackerHub
        </Link>

        <div className="hackathon-banner">
          <div className="hackathon-banner-glow" aria-hidden="true" />
          <div className="hackathon-card-categories">
            {hackathon.categories.map((c) => (
              <span key={c} className="badge badge-accent">{c}</span>
            ))}
          </div>
          <h2 className="hackathon-banner-title">{hackathon.name}</h2>
          <p className="hackathon-banner-desc">{hackathon.description}</p>
        </div>

        <div className="hackathon-details-grid">
          <div className="hackathon-details-main card">
            <h4>Themes</h4>
            <div className="hackathon-card-categories">
              {hackathon.themes.map((t) => (
                <span key={t} className="badge">{t}</span>
              ))}
            </div>

            <h4>Eligibility</h4>
            <p>{hackathon.eligibility}</p>

            <h4>Important dates</h4>
            <ul className="task-list">
              {hackathon.importantDates.map((d) => (
                <li key={d.label}>
                  <Icon name="calendar" size={14} />
                  <strong>{d.label}:</strong>&nbsp;{d.date}
                </li>
              ))}
            </ul>
          </div>

          <div className="hackathon-details-side">
            <div className="card project-details-stat-card">
              <h4>Countdown</h4>
              <div className="hackathon-countdown-large">
                <Icon name="clock" size={16} />
                {countdownLabel}
              </div>
            </div>

            <div className="card project-details-stat-card">
              <h4>Prize</h4>
              <div className="project-details-deadline">
                <Icon name="trophy" size={15} />
                {hackathon.prize}
              </div>
            </div>

            <div className="card project-details-stat-card">
              <h4>Team size</h4>
              <div className="project-details-deadline">
                <Icon name="users" size={15} />
                {hackathon.teamSize}
              </div>
            </div>

            <div className="card project-details-stat-card">
              <h4>Mode</h4>
              <div className="project-details-deadline">
                <Icon name="target" size={15} />
                {hackathon.mode}
              </div>
            </div>

            <a
              href={hackathon.registrationUrl || hackathon.website}
              target="_blank"
              rel="noreferrer"
              className={`btn ${isClosed ? 'btn-secondary' : 'btn-primary'}`}
            >
              {isClosed ? 'Registration Closed' : 'Apply / Register'}
              <Icon name="external" size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
