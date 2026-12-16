import { apiClient } from './api.js';

export function fetchProjects() {
  return apiClient.get('/projects');
}

export function fetchProjectById(id) {
  return apiClient.get(`/projects/${encodeURIComponent(id)}`);
}

export function createProject(project) {
  return apiClient.post('/projects', project);
}

export function updateProject(id, project) {
  return apiClient.put(`/projects/${encodeURIComponent(id)}`, project);
}

export function patchProject(id, changes) {
  return apiClient.patch(`/projects/${encodeURIComponent(id)}`, changes);
}

export function deleteProject(id) {
  return apiClient.delete(`/projects/${encodeURIComponent(id)}`);
}
