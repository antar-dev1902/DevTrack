import { useEffect, useMemo, useState } from 'react';
import Icon from './icons/ImageIcon.jsx';
import LeaderboardRow from './LeaderboardRow.jsx';
import leaderboardData from '../data/leaderboardData.js';
import profileData from '../data/profileData.js';
import { fetchLeaderboard } from '../services/leaderboardApi.js';

export default function Leaderboard({ currentUserXp, currentUserName = profileData.name }) {
  const [entries, setEntries] = useState(leaderboardData);

  useEffect(() => {
    if (typeof fetch !== 'function') return;
    let active = true;
    fetchLeaderboard()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setEntries(data);
        }
      })
      .catch(() => {
        // Fallback to seed leaderboard data if JSON Server is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const ranked = useMemo(() => {
    const allUsers = [
      ...entries,
      { id: 'you', name: currentUserName, xp: currentUserXp, isCurrentUser: true },
    ];
    return [...allUsers].sort((a, b) => b.xp - a.xp);
  }, [entries, currentUserXp, currentUserName]);

  return (
    <div className="leaderboard card">
      <div className="leaderboard-header">
        <Icon name="trophy" size={16} />
        <h3>Leaderboard</h3>
      </div>
      <ul className="leaderboard-list">
        {ranked.map((user, i) => (
          <LeaderboardRow key={user.id} rank={i + 1} name={user.name} xp={user.xp} isCurrentUser={!!user.isCurrentUser} />
        ))}
      </ul>
    </div>
  );
}
