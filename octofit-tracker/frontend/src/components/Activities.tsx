import { CapabilityCard } from './CapabilityCard.js';
import { apiPaths, getJson, type Activity } from '../api/client.js';

const loadActivities = () =>
  getJson<{ activities: Activity[] }>(apiPaths.activities).then(({ activities }) => activities);

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyMessage="No activities yet."
      load={loadActivities}
      renderItem={(activity) => <>{activity.type} — {activity.minutes} minutes, {activity.points} points</>}
    />
  );
}
