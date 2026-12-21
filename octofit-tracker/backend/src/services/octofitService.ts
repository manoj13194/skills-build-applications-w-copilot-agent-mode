import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function isObjectId(input: unknown): input is string {
  return typeof input === 'string' && mongoose.isValidObjectId(input);
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError('Activity must be an object', 400);
  const { userId, teamId, type, minutes } = input;
  if (!isObjectId(userId) || !isObjectId(teamId)) {
    throw httpError('Valid userId and teamId are required', 400);
  }
  if (typeof type !== 'string' || type.trim().length === 0) {
    throw httpError('Activity type is required', 400);
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw httpError('Minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([User.exists({ _id: userId }), Team.exists({ _id: teamId })]);
  if (!user || !team) throw httpError('User or team not found', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw httpError('Team must be an object', 400);
  const { name, mascot } = input;
  const members = input.members ?? [];
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw httpError('Team name is required', 400);
  }
  if (typeof mascot !== 'string' || mascot.trim().length === 0) {
    throw httpError('Team mascot is required', 400);
  }
  if (!Array.isArray(members) || !members.every(isObjectId)) {
    throw httpError('Members must be an array of valid user IDs', 400);
  }
  const uniqueMembers = [...new Set(members)];
  if (uniqueMembers.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: uniqueMembers } });
    if (existingMembers !== uniqueMembers.length) throw httpError('One or more members were not found', 404);
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: uniqueMembers });
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamId: team._id.toString(),
      teamName: team.name,
      mascot: team.mascot,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw httpError('User not found', 404);

  const activities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus = new Map<string, number>();
  for (const activity of activities) {
    const type = activity.type.toLowerCase();
    const focus = type === 'run' || type === 'cycle' || type === 'walk' ? 'endurance' : type;
    activityFocus.set(focus, (activityFocus.get(focus) ?? 0) + 1);
  }
  const workouts = await Workout.find().lean();
  return workouts
    .map((workout) => {
      const focus = workout.focus.toLowerCase();
      const matchesGoal = focus === user.fitnessGoal.toLowerCase();
      const matchingActivities = activityFocus.get(focus) ?? 0;
      const reason = matchesGoal
        ? `Recommended for your ${user.fitnessGoal} goal and activity pattern.`
        : matchingActivities > 0
          ? `Matches your ${focus} activity pattern.`
          : 'Suggested to help diversify your activity.';
      return { ...workout, reason, score: (matchesGoal ? 1_000 : 0) + matchingActivities };
    })
    .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title))
    .map(({ score: _score, ...workout }) => workout);
}

export { User };
