import Icon from './icons/ImageIcon.jsx';

export default function HackathonCard({ hackathon }) {
  // Safe date formatter
  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Determine mode and location
  const rawMode = (hackathon.mode || '').toLowerCase();
  const isVirtual = hackathon.virtual === true || rawMode === 'online';
  const isHybrid = hackathon.hybrid === true || rawMode === 'hybrid';
  const modeLabel = isVirtual ? 'Online' : isHybrid ? 'Hybrid' : 'In-Person';

  let locationText = 'Online / Virtual';
  if (!isVirtual) {
    const parts = [
      hackathon.venue,
      hackathon.city,
      hackathon.state,
      hackathon.countryCode || hackathon.country,
    ].filter(Boolean);
    locationText = parts.length > 0 ? parts.join(', ') : 'Location TBA';
  }

  // Determine organizer or platform name
  const organizer =
    hackathon.organizer ||
    hackathon.platform ||
    (hackathon.mlhAssociated ? 'MLH Partner' : 'Community');

  // Dates
  const startDateStr = formatDate(hackathon.startAt || hackathon.start);
  const endDateStr = formatDate(hackathon.endAt || hackathon.end);
  const dateRange =
    startDateStr === endDateStr
      ? startDateStr
      : `${startDateStr} – ${endDateStr}`;

  // Registration deadline: explicit deadline or start date
  const deadlineStr = formatDate(
    hackathon.registrationDeadline || hackathon.deadline || hackathon.startAt || hackathon.start
  );

  // Status badge styling and text
  const status = hackathon.status || 'Upcoming';
  let badgeClass = 'badge-upcoming';
  let statusText = 'Upcoming';

  if (status === 'Open') {
    badgeClass = 'badge-open';
    statusText = 'Open for Registration';
  } else if (status === 'Closed') {
    badgeClass = 'badge-closed';
    statusText = 'Closed';
  } else if (status === 'Status unavailable') {
    badgeClass = 'badge-dim';
    statusText = 'Status unavailable';
  }

  // Prize pool if available
  const prize = hackathon.prizePool || hackathon.prize;

  // Safe registration or details link
  const targetUrl =
    hackathon.registrationUrl ||
    hackathon.url ||
    hackathon.website;
  const hasValidUrl =
    typeof targetUrl === 'string' &&
    (targetUrl.startsWith('http://') || targetUrl.startsWith('https://'));

  // Description with clean fallback
  const description =
    hackathon.description ||
    'Join fellow developers to collaborate on exciting projects, learn new skills, and solve real-world challenges.';

  return (
    <div className="hackathon-card card card-hover fade-up">
      <div className="hackathon-card-top">
        <div>
          <span className="hackathon-organizer">{organizer}</span>
          <h3>{hackathon.name || 'Untitled Hackathon'}</h3>
        </div>
        <span className={`badge ${badgeClass}`}>
          {statusText}
        </span>
      </div>

      <div className="hackathon-card-categories">
        <span className="badge">
          <Icon name="target" size={12} />
          {modeLabel}
        </span>
        {hackathon.city && !isVirtual && (
          <span className="badge badge-accent">
            {hackathon.city}
          </span>
        )}
      </div>

      <p className="hackathon-card-desc">{description}</p>

      <div className="hackathon-card-meta">
        <div className="hackathon-card-meta-row">
          <Icon name="calendar" size={14} />
          <span>Dates: {dateRange}</span>
        </div>

        <div className="hackathon-card-meta-row">
          <Icon name="clock" size={14} />
          <span>Deadline: {deadlineStr}</span>
        </div>

        <div className="hackathon-card-meta-row">
          <Icon name="compass" size={14} />
          <span>{locationText}</span>
        </div>

        {prize && (
          <div className="hackathon-card-meta-row">
            <Icon name="trophy" size={14} />
            <span>Prize: {prize}</span>
          </div>
        )}
      </div>

      {hasValidUrl ? (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-small hackathon-card-cta"
        >
          View & Register
          <Icon name="external" size={14} />
        </a>
      ) : (
        <span className="hackathon-no-url">Registration link unavailable</span>
      )}
    </div>
  );
}
