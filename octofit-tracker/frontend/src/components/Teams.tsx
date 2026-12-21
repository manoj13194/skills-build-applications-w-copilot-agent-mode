import { CapabilityCard } from './CapabilityCard.js';
import { getTeams } from '../api/client.js';

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyMessage="No teams yet."
      load={getTeams}
      renderItem={(team) => <>{team.name} — {team.members.length} {team.members.length === 1 ? 'member' : 'members'}</>}
    />
  );
}
