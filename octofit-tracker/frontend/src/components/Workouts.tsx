import { CapabilityCard } from './CapabilityCard.js';
import { apiPaths, getJson, type WorkoutSuggestion } from '../api/client.js';

const loadSuggestions = () =>
  getJson<{ suggestions: WorkoutSuggestion[] }>(apiPaths.workoutSuggestions('mona@example.com'))
    .then(({ suggestions }) => suggestions);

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
