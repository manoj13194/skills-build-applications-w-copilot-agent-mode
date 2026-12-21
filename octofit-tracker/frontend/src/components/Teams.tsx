import { CapabilityCard } from './CapabilityCard.js';
import { apiPaths, getJson, type Team } from '../api/client.js';

const loadTeams = () => getJson<{ teams: Team[] }>(apiPaths.teams).then(({ teams }) => teams);

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyMessage="No teams yet."
      load={loadTeams}
      renderItem={(team) => <>{team.name} — {team.members.length} {team.members.length === 1 ? 'member' : 'members'}</>}
    />
  );
}
