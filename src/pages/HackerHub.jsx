import { useState, useEffect } from 'react';
import Icon from '../components/icons/ImageIcon.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import HackathonCard from '../components/HackathonCard.jsx';
import { fetchHackathons as fetchLocalHackathons } from '../services/hackathonsApi.js';
import '../styles/hackerHub.css';

// Public Hackalendar API endpoint (configurable via .env)
const PRIMARY_API_URL =
  import.meta.env.VITE_HACKATHONS_API_URL || 'https://hackalendar.com/api/events';
const PROXY_API_URL = '/api/hackalendar';

// Category options for filtering
const categoryOptions = [
  { value: 'All', label: 'All Hackathons' },
  { value: 'Open', label: 'Open Hackathons' },
  { value: 'Upcoming', label: 'Upcoming Hackathons' },
];

const ITEMS_PER_PAGE = 6;

export default function HackerHub() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch real hackathon data from Hackalendar API on mount
  const fetchHackathons = async () => {
    setLoading(true);
    setError(null);

    try {
      let response;
      try {
        // Attempt 1: Fetch directly from the Hackalendar live API
        response = await fetch(PRIMARY_API_URL);
      } catch {
        // Attempt 2: If browser blocks direct fetch, fallback to Vite local proxy
        response = await fetch(PROXY_API_URL);
      }

      if (!response.ok) {
        throw new Error(`Server returned status code: ${response.status}`);
      }

      const json = await response.json();
      // Hackalendar returns { data: [ ... ], meta: { ... } }
      const list = Array.isArray(json)
        ? json
        : Array.isArray(json.data)
        ? json.data
        : [];

      setHackathons(list);
    } catch {
      try {
        const localHackathons = await fetchLocalHackathons();
        setHackathons(Array.isArray(localHackathons) ? localHackathons : []);
      } catch {
        setError('Unable to load live hackathons. Please check your internet connection or JSON Server.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHackathons();
  }, []);

  // Determine simple status for each hackathon based on its dates
  const getHackathonCategory = (hackathon) => {
    const startDateStr = hackathon.startAt || hackathon.start;
    const endDateStr = hackathon.endAt || hackathon.end;
    const deadlineStr = hackathon.registrationDeadline || hackathon.deadline;

    if (!startDateStr && !endDateStr) {
      return 'Status unavailable';
    }

    const now = new Date();
    const startDate = startDateStr ? new Date(startDateStr) : null;
    const endDate = endDateStr ? new Date(endDateStr) : null;
    const deadline = deadlineStr ? new Date(deadlineStr) : null;

    // If deadline has passed or event ended
    if (deadline && !isNaN(deadline.getTime()) && deadline < now) {
      return 'Closed';
    }
    if (endDate && !isNaN(endDate.getTime()) && endDate < now) {
      return 'Closed';
    }

    if (startDate && !isNaN(startDate.getTime())) {
      const diffInDays = Math.ceil((startDate - now) / (1000 * 60 * 60 * 24));

      // If already started but not ended yet -> ongoing / open
      if (diffInDays <= 0 && endDate && endDate >= now) {
        return 'Open';
      }

      // Starting within next 30 days -> actively open for registration
      if (diffInDays <= 30) {
        return 'Open';
      }

      // Starting further out -> upcoming
      return 'Upcoming';
    }

    return 'Upcoming';
  };

  // When user switches categories, reset to page 1
  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setCurrentPage(1);
  };

  // When user types in search bar, reset to page 1
  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
    setCurrentPage(1);
  };

  // Filter hackathons by category and search text
  const filtered = hackathons.filter((h) => {
    const status = getHackathonCategory(h);

    // Filter by Open or Upcoming
    if (category === 'Open' && status !== 'Open') {
      return false;
    }
    if (category === 'Upcoming' && status !== 'Upcoming') {
      return false;
    }

    // Filter by search query
    const q = query.trim().toLowerCase();
    if (!q) return true;

    const nameMatch = h.name && h.name.toLowerCase().includes(q);
    const cityMatch = h.city && h.city.toLowerCase().includes(q);
    const organizerMatch = h.organizer && h.organizer.toLowerCase().includes(q);
    const descMatch = h.description && h.description.toLowerCase().includes(q);

    return nameMatch || cityMatch || organizerMatch || descMatch;
  });

  // Calculate pagination values
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentHackathons = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  return (
    <div className="hackerhub-page section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">
            <Icon name="trophy" size={14} />
            HackerHub
          </span>
          <h2>Find your next challenge.</h2>
          <p>
            Explore live hackathons and developer competitions fetched directly from Hackalendar.
          </p>
        </div>

        <div className="projects-toolbar">
          <SearchBar
            value={query}
            onChange={handleSearchChange}
            placeholder="Search hackathons by name, city, or organizer..."
          />
          <FilterBar
            options={categoryOptions}
            active={category}
            onChange={handleCategoryChange}
          />
        </div>

        {/* 1. Loading State */}
        {loading && (
          <div className="empty-state card">
            <div className="loading-spinner"></div>
            <p>Loading hackathons...</p>
          </div>
        )}

        {/* 2. Error State with Retry Button */}
        {!loading && error && (
          <div className="empty-state card">
            <Icon name="x" size={24} />
            <p className="error-message">{error}</p>
            <button onClick={fetchHackathons} className="btn btn-primary btn-small">
              Retry
            </button>
          </div>
        )}

        {/* 3. Empty State (No hackathons match) */}
        {!loading && !error && filtered.length === 0 && (
          <div className="empty-state card">
            <Icon name="search" size={22} />
            <p>No hackathons found.</p>
          </div>
        )}

        {/* 4. Hackathon Grid */}
        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="hackathon-grid">
              {currentHackathons.map((h) => (
                <HackathonCard
                  key={h.id || h.slug || h.name}
                  hackathon={{
                    ...h,
                    status: getHackathonCategory(h),
                  }}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="pagination">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="btn btn-secondary btn-small"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="btn btn-secondary btn-small"
              >
                Next
              </button>
            </div>
          </>
        )}

        {/* API attribution */}
        <p className="api-credit-notice">
          Live data provided by{' '}
          <a
            href="https://hackalendar.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Hackalendar
          </a>
          .
        </p>
      </div>
    </div>
  );
}
