
import { useState, useEffect } from 'react';
import Icon from '../components/icons/ImageIcon.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import HackathonCard from '../components/HackathonCard.jsx';
import { fetchHackathons as fetchLocalHackathons } from '../services/hackathonsApi.js';
import '../styles/hackerHub.css';

// Vercel serverless API endpoint
const API_URL = '/api/hackathons';

// Category options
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

  // Fetch hackathons from Vercel API
  const fetchHackathons = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const json = await response.json();

      console.log('API RESPONSE:', json);

      // Extract events from supported response structures
      const list = Array.isArray(json)
        ? json
        : Array.isArray(json.events)
        ? json.events
        : Array.isArray(json.data)
        ? json.data
        : Array.isArray(json.results)
        ? json.results
        : Array.isArray(json.hackathons)
        ? json.hackathons
        : Array.isArray(json.data?.events)
        ? json.data.events
        : [];

      console.log('TOTAL HACKATHONS:', list.length);

      if (list.length === 0) {
        throw new Error('No hackathon records found in API response.');
      }

      setHackathons(list);
      setCurrentPage(1);
    } catch (err) {
      console.error('Hackathon fetch error:', err);

      // Fallback to local API service
      try {
        const localHackathons = await fetchLocalHackathons();

        if (!Array.isArray(localHackathons) || localHackathons.length === 0) {
          throw new Error('Local API returned no hackathons.');
        }

        setHackathons(localHackathons);
        setCurrentPage(1);
      } catch (fallbackError) {
        console.error('Fallback fetch error:', fallbackError);

        setError(
          'Unable to load hackathons. Please check your Vercel API configuration.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHackathons();
  }, []);

  // Determine hackathon status using event dates
  const getHackathonCategory = (hackathon) => {
    const startDateStr =
      hackathon.startAt ||
      hackathon.start ||
      hackathon.start_date;

    const endDateStr =
      hackathon.endAt ||
      hackathon.end ||
      hackathon.end_date;

    const deadlineStr =
      hackathon.registrationDeadline ||
      hackathon.deadline ||
      hackathon.registration_deadline;

    if (!startDateStr && !endDateStr) {
      return 'Status unavailable';
    }

    const now = new Date();

    const startDate = startDateStr
      ? new Date(startDateStr)
      : null;

    const endDate = endDateStr
      ? new Date(endDateStr)
      : null;

    const deadline = deadlineStr
      ? new Date(deadlineStr)
      : null;

    if (
      deadline &&
      !isNaN(deadline.getTime()) &&
      deadline < now
    ) {
      return 'Closed';
    }

    if (
      endDate &&
      !isNaN(endDate.getTime()) &&
      endDate < now
    ) {
      return 'Closed';
    }

    if (startDate && !isNaN(startDate.getTime())) {
      const diffInDays = Math.ceil(
        (startDate - now) / (1000 * 60 * 60 * 24)
      );

      if (
        diffInDays <= 0 &&
        endDate &&
        !isNaN(endDate.getTime()) &&
        endDate >= now
      ) {
        return 'Open';
      }

      if (diffInDays <= 30) {
        return 'Open';
      }

      return 'Upcoming';
    }

    return 'Upcoming';
  };

  // Handle category changes
  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setCurrentPage(1);
  };

  // Handle search changes
  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
    setCurrentPage(1);
  };

  // Filter hackathons
  const filtered = hackathons.filter((h) => {
    const status = getHackathonCategory(h);

    if (category === 'Open' && status !== 'Open') {
      return false;
    }

    if (category === 'Upcoming' && status !== 'Upcoming') {
      return false;
    }

    const q = query.trim().toLowerCase();

    if (!q) return true;

    const searchableText = [
      h.name,
      h.title,
      h.city,
      h.location,
      h.organizer,
      h.description,
    ]
      .filter((value) => typeof value === 'string')
      .join(' ')
      .toLowerCase();

    return searchableText.includes(q);
  });

  // Pagination
  const totalPages =
    Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;

  const startIndex =
    (currentPage - 1) * ITEMS_PER_PAGE;

  const currentHackathons = filtered.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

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
            Explore live hackathons and developer competitions.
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

        {/* Loading State */}
        {loading && (
          <div className="empty-state card">
            <div className="loading-spinner"></div>
            <p>Loading hackathons...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="empty-state card">
            <Icon name="x" size={24} />
            <p className="error-message">{error}</p>

            <button
              onClick={fetchHackathons}
              className="btn btn-primary btn-small"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filtered.length === 0 && (
          <div className="empty-state card">
            <Icon name="search" size={22} />
            <p>No hackathons found.</p>
          </div>
        )}

        {/* Hackathon Grid */}
        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="hackathon-grid">
              {currentHackathons.map((h, index) => (
                <HackathonCard
                  key={h.id || h.slug || h.name || h.title || index}
                  hackathon={{
                    ...h,
                    name: h.name || h.title,
                    status: getHackathonCategory(h),
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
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

        {/* API Attribution */}
        <p className="api-credit-notice">
          Live data provided by{' '}
          <a
            href="https://gtmhackathons.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            GTM Hackathons
          </a>.
        </p>

      </div>
    </div>
  );
}
