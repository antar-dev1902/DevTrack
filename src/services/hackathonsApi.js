import { apiClient } from './api.js';

export function fetchHackathons() {
  return apiClient.get('/hackathons');
}

export function fetchHackathonById(id) {
  return apiClient.get(`/hackathons/${encodeURIComponent(id)}`);
}
