import { CapabilityCard } from './CapabilityCard.js';
import { getActivities } from '../api/client.js';

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyMessage="No activities yet."
      load={getActivities}
      renderItem={(activity) => <>{activity.type} — {activity.minutes} minutes, {activity.points} points</>}
    />
  );
}
