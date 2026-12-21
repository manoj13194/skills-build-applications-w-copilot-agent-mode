import { CapabilityCard } from './CapabilityCard.js';
import { getWorkoutSuggestions } from '../api/client.js';

const loadSuggestions = () => getWorkoutSuggestions('mona@example.com');

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyMessage="No workout suggestions available."
      load={loadSuggestions}
      renderItem={(workout) => (
        <>
          <strong>{workout.title}</strong>
          <p className="mb-0">{workout.reason}</p>
          {(workout.focus || workout.minutes || workout.difficulty) && (
            <small>
              {[workout.focus, workout.minutes && `${workout.minutes} minutes`, workout.difficulty]
                .filter(Boolean)
                .join(' · ')}
            </small>
          )}
        </>
      )}
    />
  );
}
