import { CapabilityCard } from './CapabilityCard.js';
import { apiPaths, getJson, type LeaderboardEntry } from '../api/client.js';

const loadLeaderboard = () =>
  getJson<{ leaderboard: LeaderboardEntry[] }>(apiPaths.leaderboard).then(({ leaderboard }) => leaderboard);

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No leaderboard rankings yet."
      load={loadLeaderboard}
      renderItem={(entry) => <>{entry.rank}. {entry.teamName} — {entry.totalPoints} points</>}
    />
  );
}
