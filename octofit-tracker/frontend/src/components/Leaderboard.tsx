import { CapabilityCard } from './CapabilityCard.js';
import { getLeaderboard } from '../api/client.js';

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No leaderboard rankings yet."
      load={getLeaderboard}
      renderItem={(entry) => <>{entry.rank}. {entry.teamName} — {entry.totalPoints} points</>}
    />
  );
}
