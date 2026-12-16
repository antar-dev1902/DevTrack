import { useCallback, useContext, useEffect, useMemo } from 'react';
import { LearningPreferencesContext } from './LearningPreferencesContext.js';
import { AuthContext } from './AuthContext.js';
import { DEFAULT_PREFERENCES, normalizePreferences, validateLearningGoal } from './learningPreferences.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { paths } from '../data/roadmapData.js';
import { fetchUserLearningPreferences, updateUserLearningPreferences } from '../services/progressApi.js';

export default function LearningPreferencesProvider({ children }) {
  const auth = useContext(AuthContext);
  const userId = auth?.user?.id || null;
  const storageKey = userId ? `devtrack_learning_preferences_${userId}` : 'devtrack_learning_preferences';
  const [savedPreferences, setPreferences] = useLocalStorage(storageKey, DEFAULT_PREFERENCES);
  const preferences = useMemo(() => normalizePreferences(savedPreferences), [savedPreferences]);

  useEffect(() => {
    if (typeof fetch !== 'function') return;
    if (!userId) {
      setPreferences(DEFAULT_PREFERENCES);
      return;
    }
    let active = true;
    fetchUserLearningPreferences(userId)
      .then((remote) => {
        if (active && remote) {
          setPreferences(normalizePreferences(remote));
        }
      })
      .catch(() => {
        // Keep cached preferences when JSON Server is unavailable
      });
    return () => {
      active = false;
    };
  }, [userId, setPreferences]);

  const setPreferredPath = useCallback((pathId) => {
    if (!paths.some((path) => path.id === pathId)) return;
    setPreferences((previous) => {
      const next = { ...normalizePreferences(previous), preferredPathId: pathId };
      if (typeof fetch === 'function' && userId) {
        updateUserLearningPreferences(userId, next).catch(() => {});
      }
      return next;
    });
  }, [userId, setPreferences]);

  const saveGoal = useCallback((goal) => {
    if (Object.keys(validateLearningGoal(goal)).length) return false;
    const path = paths.find((item) => item.skillIds.includes(goal.skillId));
    setPreferences((previous) => {
      const next = {
        ...normalizePreferences(previous),
        preferredPathId: path.id,
        goal: { skillId: goal.skillId, pathId: path.id, targetDate: goal.targetDate },
      };
      if (typeof fetch === 'function' && userId) {
        updateUserLearningPreferences(userId, next).catch(() => {});
      }
      return next;
    });
    return true;
  }, [userId, setPreferences]);

  const clearGoal = useCallback(() => {
    setPreferences((previous) => {
      const next = { ...normalizePreferences(previous), goal: null };
      if (typeof fetch === 'function' && userId) {
        updateUserLearningPreferences(userId, next).catch(() => {});
      }
      return next;
    });
  }, [userId, setPreferences]);

  const value = useMemo(() => ({ ...preferences, setPreferredPath, saveGoal, clearGoal }),
    [preferences, setPreferredPath, saveGoal, clearGoal]);

  return <LearningPreferencesContext.Provider value={value}>{children}</LearningPreferencesContext.Provider>;
}
