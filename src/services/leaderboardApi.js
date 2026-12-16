import { apiClient } from './api.js';

export function fetchLeaderboard() {
  return apiClient.get('/leaderboard');
}
