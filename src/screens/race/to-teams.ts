import { router } from 'expo-router';

/** The race is a room off the Teams page, also when it was opened from a link. */
export const toTeams = () => router.dismissTo('/teams');
