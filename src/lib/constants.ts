export const TEAMS = ['AI', 'BB', 'CC', 'IS', 'NN', 'PP'] as const;

export const GAMES = [
  'Carrom',
  'Chess',
  'Volleyball',
  'Badminton',
  'Cricket',
  'Executive Golf',
  'Football',
  'TT',
] as const;

export const POINTS = {
  '1st Place': 100,
  '2nd Place': 80,
  '3rd Place': 60,
  Eliminated: 0,
} as const;

export const SF_RESULTS = ['Qualified', 'Eliminated'] as const;
export const FINAL_RESULTS = [
  '1st Place',
  '2nd Place',
  '3rd Place',
  'Eliminated',
] as const;
