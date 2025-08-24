import type {
  TEAMS,
  GAMES,
  SF_RESULTS,
  FINAL_RESULTS,
} from '@/lib/constants';

export type Team = (typeof TEAMS)[number];
export type Game = (typeof GAMES)[number];
export type Pool = 'A' | 'B' | null;
export type SfResult = (typeof SF_RESULTS)[number] | null;
export type FinalResult = (typeof FINAL_RESULTS)[number] | null;

export interface GameState {
  pool: Pool;
  sf: SfResult;
  final: FinalResult;
  points: number;
}

export type PoolAssignments = Record<Game, Record<Team, Pool>>;
export type GameResults = Record<Game, Record<Team, GameState>>;
