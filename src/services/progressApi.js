import { apiClient } from './api.js';
import { DEFAULT_PREFERENCES } from '../context/learningPreferences.js';

export async function createUserProgress(userId, projects) {
  return apiClient.post('/progress', {
    id: `prog-${userId}`,
    userId,
    completedSkillIds: [],
    projects,
  });
}

export async function fetchUserProgress(userId) {
  if (!userId) {
    return { id: null, userId: null, completedSkillIds: [] };
  }
  const records = await apiClient.get(`/progress?userId=${encodeURIComponent(userId)}`);
  if (Array.isArray(records) && records.length > 0) {
    return records[0];
  }
  return createUserProgress(userId);
}

export async function updateUserProgress(progressId, completedSkillIds, userId = null) {
  if (!progressId) {
    if (!userId) {
      throw new Error('Cannot update progress without a progressId or userId.');
    }
    const record = await fetchUserProgress(userId);
    return apiClient.patch(`/progress/${encodeURIComponent(record.id)}`, { completedSkillIds });
  }
  return apiClient.patch(`/progress/${encodeURIComponent(progressId)}`, { completedSkillIds });
}

export async function fetchUserLearningPreferences(userId) {
  if (!userId) {
    return { ...DEFAULT_PREFERENCES };
  }
  const records = await apiClient.get(`/learningPreferences?userId=${encodeURIComponent(userId)}`);
  if (Array.isArray(records) && records.length > 0) {
    return records[0];
  }
  return apiClient.post('/learningPreferences', {
    id: `pref-${userId}`,
    userId,
    ...DEFAULT_PREFERENCES,
  });
}

export async function updateUserLearningPreferences(userId, preferences) {
  if (!userId) return null;
  const record = await fetchUserLearningPreferences(userId);
  return apiClient.patch(`/learningPreferences/${encodeURIComponent(record.id)}`, {
    preferredPathId: preferences.preferredPathId,
    goal: preferences.goal ?? null,
  });
}
