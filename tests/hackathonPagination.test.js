import test from 'node:test';
import assert from 'node:assert/strict';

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

test('1. Pagination handles 15 hackathons with 6 per page correctly across 3 pages', () => {
  // Mock dataset of 15 items matching Hackalendar API count
  const mock15Hackathons = Array.from({ length: 15 }, (_, i) => ({
    id: `hack-${i + 1}`,
    name: `Hackathon ${i + 1}`,
  }));

  // Page 1
  const page1 = paginateItems(mock15Hackathons, 1, 6);
  assert.equal(page1.totalPages, 3, 'Total pages must be 3 for 15 items with 6 per page');
  assert.equal(page1.pageItems.length, 6, 'Page 1 must contain exactly 6 items');
  assert.equal(page1.pageItems[0].name, 'Hackathon 1');
  assert.equal(page1.pageItems[5].name, 'Hackathon 6');
  assert.equal(page1.canGoPrev, false, 'Previous button must be disabled on page 1');
  assert.equal(page1.canGoNext, true, 'Next button must be enabled on page 1');

  // Page 2
  const page2 = paginateItems(mock15Hackathons, 2, 6);
  assert.equal(page2.pageItems.length, 6, 'Page 2 must contain exactly 6 items');
  assert.equal(page2.pageItems[0].name, 'Hackathon 7');
  assert.equal(page2.pageItems[5].name, 'Hackathon 12');
  assert.equal(page2.canGoPrev, true, 'Previous button must be enabled on page 2');
  assert.equal(page2.canGoNext, true, 'Next button must be enabled on page 2');

  // Page 3
  const page3 = paginateItems(mock15Hackathons, 3, 6);
  assert.equal(page3.pageItems.length, 3, 'Page 3 must contain remaining 3 items (13, 14, 15)');
  assert.equal(page3.pageItems[0].name, 'Hackathon 13');
  assert.equal(page3.pageItems[2].name, 'Hackathon 15');
  assert.equal(page3.canGoPrev, true, 'Previous button must be enabled on page 3');
  assert.equal(page3.canGoNext, false, 'Next button must be disabled on page 3');
});

test('2. Empty results return 1 total page and 0 items without throwing errors', () => {
  const emptyItems = [];
  const result = paginateItems(emptyItems, 1, 6);

  assert.equal(result.pageItems.length, 0);
  assert.equal(result.totalPages, 1);
  assert.equal(result.canGoPrev, false);
  assert.equal(result.canGoNext, false);
});

test('3. Categorization logic correctly identifies Open, Upcoming, Closed, and Unavailable', () => {
  const refDate = new Date('2026-10-27T12:00:00Z');

  // Within 30 days -> Open
  const openEvent = { id: '1', startAt: '2026-11-14T10:00:00Z' };
  assert.equal(getHackathonCategory(openEvent, refDate), 'Open');

  // Active ongoing event -> Open
  const ongoingEvent = { id: '1b', startAt: '2026-08-26T00:00:00Z', endAt: '2026-10-30T23:59:59Z' };
  assert.equal(getHackathonCategory(ongoingEvent, refDate), 'Open');

  // More than 30 days away -> Upcoming
  const upcomingEvent = { id: '2', startAt: '2027-02-12T10:00:00Z' };
  assert.equal(getHackathonCategory(upcomingEvent, refDate), 'Upcoming');

  // In the past -> Closed
  const closedEvent = { id: '3', startAt: '2026-09-01T10:00:00Z', endAt: '2026-09-02T10:00:00Z' };
  assert.equal(getHackathonCategory(closedEvent, refDate), 'Closed');

  // Missing date -> Status unavailable
  const missingDateEvent = { id: '4' };
  assert.equal(getHackathonCategory(missingDateEvent, refDate), 'Status unavailable');
});
