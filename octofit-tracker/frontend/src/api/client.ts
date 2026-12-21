// Relative /api paths go through the Vite dev proxy, so port 8000 never needs to be public.
export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.json() as Promise<T>;
}

export type Activity = { type: string; minutes: number; points: number };
export type Team = { name: string; members: string[] };
export type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
export type WorkoutSuggestion = {
  title: string;
  reason: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
};

export async function getActivities(): Promise<Activity[]> {
  const { activities } = await getJson<{ activities: Activity[] }>('/api/activities');
  return activities;
}

export async function getTeams(): Promise<Team[]> {
  const { teams } = await getJson<{ teams: Team[] }>('/api/teams');
  return teams;
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { leaderboard } = await getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
  return leaderboard;
}

export async function getWorkoutSuggestions(userEmail: string): Promise<WorkoutSuggestion[]> {
  const { suggestions } = await getJson<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  );
  return suggestions;
}
