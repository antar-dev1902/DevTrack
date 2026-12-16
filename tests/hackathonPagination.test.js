import { describe, test, expect, beforeEach } from '@jest/globals';

// Helper function that mirrors the pagination calculation in HackerHub.jsx
function paginateItems(items, currentPage, itemsPerPage = 6) {
  const totalPages = Math.ceil(items.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const pageItems = items.slice(startIndex, startIndex + itemsPerPage);
  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return {
    pageItems,
    totalPages,
    currentPage,
    canGoPrev,
    canGoNext,
  };
}

// Helper function that mirrors the category determination in HackerHub.jsx
function getHackathonCategory(hackathon, referenceDate = new Date('2026-10-27T12:00:00Z')) {
  const startDateStr = hackathon.startAt || hackathon.start;
  const endDateStr = hackathon.endAt || hackathon.end;
  const deadlineStr = hackathon.registrationDeadline || hackathon.deadline;

  if (!startDateStr && !endDateStr) {
    return 'Status unavailable';
  }

  const now = referenceDate;
  const startDate = startDateStr ? new Date(startDateStr) : null;
  const endDate = endDateStr ? new Date(endDateStr) : null;
  const deadline = deadlineStr ? new Date(deadlineStr) : null;

  if (deadline && !isNaN(deadline.getTime()) && deadline < now) {
    return 'Closed';
  }
  if (endDate && !isNaN(endDate.getTime()) && endDate < now) {
    return 'Closed';
  }

  if (startDate && !isNaN(startDate.getTime())) {
    const diffInDays = Math.ceil((startDate - now) / (1000 * 60 * 60 * 24));

    if (diffInDays <= 0 && endDate && endDate >= now) {
      return 'Open';
    }

    if (diffInDays <= 30) {
      return 'Open';
    }

    return 'Upcoming';
  }

  return 'Upcoming';
}

describe('Hackathon Pagination and Categorization', () => {
  let mock15Hackathons;
  let refDate;

  beforeEach(() => {
    // Mock dataset of 15 items matching Hackalendar API count
    mock15Hackathons = Array.from({ length: 15 }, (_, i) => ({
      id: `hack-${i + 1}`,
      name: `Hackathon ${i + 1}`,
    }));
    refDate = new Date('2026-10-27T12:00:00Z');
  });

  test('1. Pagination handles 15 hackathons with 6 per page correctly across 3 pages', () => {
    // Page 1
    const page1 = paginateItems(mock15Hackathons, 1, 6);
    expect(page1.totalPages).toBe(3);
    expect(page1.pageItems).toHaveLength(6);
    expect(page1.pageItems[0].name).toBe('Hackathon 1');
    expect(page1.pageItems[5].name).toBe('Hackathon 6');
    expect(page1.canGoPrev).toBe(false);
    expect(page1.canGoNext).toBe(true);

    // Page 2
    const page2 = paginateItems(mock15Hackathons, 2, 6);
    expect(page2.pageItems).toHaveLength(6);
    expect(page2.pageItems[0].name).toBe('Hackathon 7');
    expect(page2.pageItems[5].name).toBe('Hackathon 12');
    expect(page2.canGoPrev).toBe(true);
    expect(page2.canGoNext).toBe(true);

    // Page 3
    const page3 = paginateItems(mock15Hackathons, 3, 6);
    expect(page3.pageItems).toHaveLength(3);
    expect(page3.pageItems[0].name).toBe('Hackathon 13');
    expect(page3.pageItems[2].name).toBe('Hackathon 15');
    expect(page3.canGoPrev).toBe(true);
    expect(page3.canGoNext).toBe(false);
  });

  test('2. Empty results return 1 total page and 0 items without throwing errors', () => {
    const emptyItems = [];
    const result = paginateItems(emptyItems, 1, 6);

    expect(result.pageItems).toHaveLength(0);
    expect(result.totalPages).toBe(1);
    expect(result.canGoPrev).toBe(false);
    expect(result.canGoNext).toBe(false);
  });

  test('3. Categorization logic correctly identifies Open, Upcoming, Closed, and Unavailable', () => {
    // Within 30 days -> Open
    const openEvent = { id: '1', startAt: '2026-11-14T10:00:00Z' };
    expect(getHackathonCategory(openEvent, refDate)).toBe('Open');

    // Active ongoing event -> Open
    const ongoingEvent = { id: '1b', startAt: '2026-08-26T00:00:00Z', endAt: '2026-10-30T23:59:59Z' };
    expect(getHackathonCategory(ongoingEvent, refDate)).toBe('Open');

    // More than 30 days away -> Upcoming
    const upcomingEvent = { id: '2', startAt: '2027-02-12T10:00:00Z' };
    expect(getHackathonCategory(upcomingEvent, refDate)).toBe('Upcoming');

    // In the past -> Closed
    const closedEvent = { id: '3', startAt: '2026-09-01T10:00:00Z', endAt: '2026-09-02T10:00:00Z' };
    expect(getHackathonCategory(closedEvent, refDate)).toBe('Closed');

    // Missing date -> Status unavailable
    const missingDateEvent = { id: '4' };
    expect(getHackathonCategory(missingDateEvent, refDate)).toBe('Status unavailable');
  });
});
