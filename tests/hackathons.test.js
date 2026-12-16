import { describe, test, expect, beforeEach } from '@jest/globals';
import hackathonsData from '../src/data/hackathonsData.js';
import {
  parseDeadline,
  daysRemaining,
  getHackathonStatus,
} from '../src/utils/hackathonUtils.js';

describe('Hackathons Status and Date Utilities', () => {
  let referenceDate;

  beforeEach(() => {
    referenceDate = new Date('2026-10-26T15:00:00');
  });

  test('1. Verify that expired opportunities are identified as expired and not upcoming', () => {
    // Find a past hackathon
    const pastEvent = hackathonsData.find((h) => h.id === 'h2'); // Global Web Jam (deadline: 2026-09-12)
    expect(pastEvent).toBeDefined();

    const status = getHackathonStatus(pastEvent, referenceDate);
    const days = daysRemaining(pastEvent.deadline, referenceDate);

    expect(status).toBe('expired');
    expect(days).toBeLessThan(0);
  });

  test('2. Verify that future opportunities are categorized correctly as upcoming', () => {
    // NASA Space Apps Challenge (deadline: 2026-11-15)
    const nasaEvent = hackathonsData.find((h) => h.id === 'h1');
    expect(nasaEvent).toBeDefined();

    const status = getHackathonStatus(nasaEvent, referenceDate);
    const days = daysRemaining(nasaEvent.deadline, referenceDate);

    expect(status).toBe('upcoming');
    expect(days).toBe(20); // 20 days between Oct 26 and Nov 15
  });

  test('3. Test events with missing or unverified deadlines', () => {
    const missingDeadlineEvent = {
      id: 'test-unverified-1',
      name: 'Unverified Hackathon',
      deadline: null,
    };

    const markedUnverifiedEvent = {
      id: 'test-unverified-2',
      name: 'TBD Hackathon',
      deadline: '2026-12-01',
      status: 'unverified',
    };

    const invalidDateEvent = {
      id: 'test-unverified-3',
      name: 'Invalid Date Hackathon',
      deadline: 'not-a-date',
    };

    expect(getHackathonStatus(missingDeadlineEvent, referenceDate)).toBe('unverified');
    expect(daysRemaining(missingDeadlineEvent.deadline, referenceDate)).toBeNull();

    expect(getHackathonStatus(markedUnverifiedEvent, referenceDate)).toBe('unverified');

    expect(getHackathonStatus(invalidDateEvent, referenceDate)).toBe('unverified');
    expect(daysRemaining(invalidDateEvent.deadline, referenceDate)).toBeNull();
  });

  test('4. Confirm that registration links point to the correct official pages', () => {
    for (const h of hackathonsData) {
      const url = h.registrationUrl || h.website;
      expect(url).toBeDefined();
      expect(url).toMatch(/^https?:\/\//);
    }

    const nasa = hackathonsData.find((h) => h.id === 'h1');
    expect(nasa.registrationUrl).toBe('https://www.spaceappschallenge.org/');

    const campusHack = hackathonsData.find((h) => h.id === 'h7');
    expect(campusHack.registrationUrl).toBe('https://mlh.io');
  });

  test('5. Test date logic around midnight and timezone boundaries without UTC shift', () => {
    // Midnight on October 26
    const refMorning = new Date(2026, 9, 26, 0, 0, 1); // 2026-10-26 00:00:01
    const refEvening = new Date(2026, 9, 26, 23, 59, 58); // 2026-10-26 23:59:58
    const nextDay = new Date(2026, 9, 27, 0, 0, 1); // 2026-10-27 00:00:01

    // Event that closes on October 26
    const todayEvent = { id: 'today', deadline: '2026-10-26' };

    // In the morning of the deadline day: closes today (0 days)
    expect(daysRemaining(todayEvent.deadline, refMorning)).toBe(0);
    expect(getHackathonStatus(todayEvent, refMorning)).toBe('upcoming');

    // In the evening of the deadline day: closes today (0 days)
    expect(daysRemaining(todayEvent.deadline, refEvening)).toBe(0);
    expect(getHackathonStatus(todayEvent, refEvening)).toBe('upcoming');

    // The moment the calendar day rolls over to the 27th: closed (-1 days)
    expect(daysRemaining(todayEvent.deadline, nextDay)).toBe(-1);
    expect(getHackathonStatus(todayEvent, nextDay)).toBe('expired');

    // Verify that date-only string YYYY-MM-DD parsing does not shift day backwards
    const parsed = parseDeadline('2026-11-05');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(10); // November is month index 10
    expect(parsed.getDate()).toBe(5);
  });

  test('6. Confirm that statuses update automatically as time passes', () => {
    const dynamicEvent = {
      id: 'dynamic-test',
      name: 'Dynamic Test Challenge',
      deadline: '2026-11-01',
    };

    // Before deadline
    const beforeTime = new Date('2026-10-31T20:00:00');
    expect(getHackathonStatus(dynamicEvent, beforeTime)).toBe('upcoming');
    expect(daysRemaining(dynamicEvent.deadline, beforeTime)).toBe(1);

    // On deadline day
    const deadlineDay = new Date('2026-11-01T12:00:00');
    expect(getHackathonStatus(dynamicEvent, deadlineDay)).toBe('upcoming');
    expect(daysRemaining(dynamicEvent.deadline, deadlineDay)).toBe(0);

    // After deadline passed
    const afterTime = new Date('2026-11-02T08:00:00');
    expect(getHackathonStatus(dynamicEvent, afterTime)).toBe('expired');
    expect(daysRemaining(dynamicEvent.deadline, afterTime)).toBe(-1);
  });
});
