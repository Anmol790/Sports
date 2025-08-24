
"use client";

import { useState, useMemo, useCallback, useTransition, useEffect } from 'react';
import type { Game, Team, Pool, SfResult, FinalResult, PoolAssignments, GameResults, GameState } from '@/types';
import { GAMES, TEAMS, POINTS, SF_RESULTS, FINAL_RESULTS } from '@/lib/constants';
import { getGameInsights } from '@/ai/flows/game-insights';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Lightbulb, Edit, Save, Shield, LogIn, LogOut, Download } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';

const initialPoolAssignments: PoolAssignments = GAMES.reduce((acc, game) => {
  acc[game] = TEAMS.reduce((teamAcc, team) => {
    teamAcc[team] = null;
    return teamAcc;
  }, {} as Record<Team, Pool>);
  return acc;
}, {} as PoolAssignments);

const initialGameResults: GameResults = GAMES.reduce((acc, game) => {
  acc[game] = TEAMS.reduce((teamAcc, team) => {
    teamAcc[team] = { pool: null, sf: null, final: null, points: 0 };
    return teamAcc;
  }, {} as Record<Team, GameState>);
  return acc;
}, {} as GameResults);

const ADMIN_PASSWORD = 'admin'; // Hardcoded password

export function LeagueDashboard() {
  const [poolAssignments, setPoolAssignments] = useState<PoolAssignments>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('poolAssignments');
      return saved ? JSON.parse(saved) : initialPoolAssignments;
    }
    return initialPoolAssignments;
  });

  const [gameResults, setGameResults] = useState<GameResults>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gameResults');
      return saved ? JSON.parse(saved) : initialGameResults;
    }
    return initialGameResults;
  });

  const [selectedGameForPools, setSelectedGameForPools] = useState<Game>(GAMES[0]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    localStorage.setItem('poolAssignments', JSON.stringify(poolAssignments));
  }, [poolAssignments]);

  useEffect(() => {
    localStorage.setItem('gameResults', JSON.stringify(gameResults));
  }, [gameResults]);

  const handlePoolChange = useCallback((game: Game, team: Team, pool: Pool) => {
    setPoolAssignments(prev => ({
      ...prev,
      [game]: { ...prev[game], [team]: pool },
    }));
    setGameResults(prev => ({
      ...prev,
      [game]: { ...prev[game], [team]: { ...prev[game][team], pool } },
    }));
  }, []);

  const handleSfChange = useCallback((game: Game, team: Team, sf: SfResult) => {
    setGameResults(prev => {
      const newResults = { ...prev };
      newResults[game][team].sf = sf;
      if (sf === 'Eliminated') {
        newResults[game][team].final = 'Eliminated';
        newResults[game][team].points = POINTS['Eliminated'];
      }
      return newResults;
    });
  }, []);

  const handleFinalChange = useCallback((game: Game, team: Team, final: FinalResult) => {
    setGameResults(prev => ({
      ...prev,
      [game]: {
        ...prev[game],
        [team]: {
          ...prev[game][team],
          final,
          points: final ? POINTS[final] : 0,
        },
      },
    }));
  }, []);
  
  const handleAdminLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setIsAuthDialogOpen(false);
      setPassword('');
      setAuthError('');
    } else {
      setAuthError('Incorrect password. Please try again.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setIsEditMode(false);
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div className="text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-primary tracking-tight">
            CTO-DT-SPORTS-LEAGUE
          </h1>
          <p className="text-muted-foreground mt-2">Welcome to the League Standings Central</p>
        </div>
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Shield className="h-5 w-5" />
            <Label>Admin Mode</Label>
          </div>
          <div className="flex gap-2">
            {!isAdmin ? (
               <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <LogIn className="mr-2 h-4 w-4" /> Admin Login
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Admin Authentication</DialogTitle>
                    <DialogDescription>
                      Enter the password to access admin controls.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input 
                      id="password" 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                    />
                    {authError && <p className="text-sm text-destructive">{authError}</p>}
                  </div>
                  <Button onClick={handleAdminLogin}>Login</Button>
                </DialogContent>
              </Dialog>
            ) : (
              <Button onClick={handleAdminLogout} variant="outline">
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </Button>
            )}

            {!isEditMode ? (
              <Button onClick={() => setIsEditMode(true)} disabled={!isAdmin}>
                <Edit className="mr-2 h-4 w-4" /> Edit
              </Button>
            ) : (
              <Button onClick={() => setIsEditMode(false)}>
                <Save className="mr-2 h-4 w-4" /> Save
              </Button>
            )}
          </div>
        </Card>
      </header>

      <PoolAssignment
        selectedGame={selectedGameForPools}
        onGameChange={setSelectedGameForPools}
        assignments={poolAssignments[selectedGameForPools]}
        onPoolChange={(team, pool) => handlePoolChange(selectedGameForPools, team, pool)}
        isEditMode={isEditMode}
      />

      <Tabs defaultValue={GAMES[0]}>
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 lg:grid-cols-10">
          {GAMES.map(game => (
            <TabsTrigger key={game} value={game}>{game}</TabsTrigger>
          ))}
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
        </TabsList>
        
        {GAMES.map(game => (
          <TabsContent key={game} value={game}>
            <GameDashboard
              game={game}
              results={gameResults[game]}
              onSfChange={handleSfChange}
              onFinalChange={handleFinalChange}
              isEditMode={isEditMode}
            />
          </TabsContent>
        ))}
        
        <TabsContent value="leaderboard">
          <FinalLeaderboard gameResults={gameResults} />
        </TabsContent>
        
        <TabsContent value="ai-insights">
          <AiInsightsDashboard gameResults={gameResults} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PoolAssignment({
  selectedGame,
  onGameChange,
  assignments,
  onPoolChange,
  isEditMode,
}: {
  selectedGame: Game;
  onGameChange: (game: Game) => void;
  assignments: Record<Team, Pool>;
  onPoolChange: (team: Team, pool: Pool) => void;
  isEditMode: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Game Pool Assignment</CardTitle>
        <CardDescription>Select a game and assign teams to Pool A or Pool B.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={selectedGame} onValueChange={(value) => onGameChange(value as Game)} disabled={isEditMode}>
          <SelectTrigger className="w-full md:w-[280px]">
            <SelectValue placeholder="Select a game" />
          </SelectTrigger>
          <SelectContent>
            {GAMES.map(game => (
              <SelectItem key={game} value={game}>{game}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {TEAMS.map(team => (
            <div key={team} className="space-y-2">
              <label className="font-medium">{team}</label>
              <Select value={assignments[team] || ''} onValueChange={(value) => onPoolChange(team, value as Pool)} disabled={!isEditMode}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Pool" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Pool A</SelectItem>
                  <SelectItem value="B">Pool B</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function GameDashboard({
  game,
  results,
  onSfChange,
  onFinalChange,
  isEditMode,
}: {
  game: Game;
  results: Record<Team, GameState>;
  onSfChange: (game: Game, team: Team, result: SfResult) => void;
  onFinalChange: (game: Game, team: Team, result: FinalResult) => void;
  isEditMode: boolean;
}) {
  const sortedTeams = useMemo(() => {
    return [...TEAMS].sort((a, b) => {
      const pointsA = results[a].points;
      const pointsB = results[b].points;
      if (pointsB !== pointsA) {
        return pointsB - pointsA;
      }
      return a.localeCompare(b);
    });
  }, [results]);

  const GameIcon = Icons[game as keyof typeof Icons] || Icons['TT'];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <GameIcon className="h-6 w-6 text-primary" />
          <CardTitle>{game} Dashboard</CardTitle>
        </div>
        <CardDescription>Update semi-final and final results for {game}.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Team</TableHead>
              <TableHead>Pool</TableHead>
              <TableHead>SF Result</TableHead>
              <TableHead>Final Result</TableHead>
              <TableHead className="text-right">Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTeams.map(team => {
              const teamResult = results[team];
              return (
                <TableRow key={team}>
                  <TableCell className="font-medium">{team}</TableCell>
                  <TableCell>{teamResult.pool || 'N/A'}</TableCell>
                  <TableCell>
                    <Select value={teamResult.sf || ''} onValueChange={(value) => onSfChange(game, team, value as SfResult)} disabled={!isEditMode}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="SF Result" />
                      </SelectTrigger>
                      <SelectContent>
                        {SF_RESULTS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={teamResult.final || ''}
                      onValueChange={(value) => onFinalChange(game, team, value as FinalResult)}
                      disabled={teamResult.sf === 'Eliminated' || !isEditMode}
                    >
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Final Result" />
                      </SelectTrigger>
                      <SelectContent>
                        {FINAL_RESULTS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">{teamResult.points}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function FinalLeaderboard({ gameResults }: { gameResults: GameResults }) {
  const rankedTeams = useMemo(() => {
    const totals = TEAMS.map(team => {
      const totalPoints = GAMES.reduce((sum, game) => sum + gameResults[game][team].points, 0);
      return { team, totalPoints };
    });

    totals.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) {
        return b.totalPoints - a.totalPoints;
      }
      return a.team.localeCompare(b.team);
    });

    const finalRanks: { team: Team; totalPoints: number; rank: number }[] = [];
    let rank = 1;
    for (let i = 0; i < totals.length; i++) {
      if (i > 0 && totals[i].totalPoints < totals[i - 1].totalPoints) {
        rank = i + 1;
      }
      finalRanks.push({ ...totals[i], rank });
    }
    return finalRanks;
  }, [gameResults]);

  const handleExportCsv = () => {
    const headers = ['Rank', 'Team', ...GAMES, 'Total Points'];
    const rows = rankedTeams.map(team => [
      team.rank,
      team.team,
      ...GAMES.map(game => gameResults[game][team.team].points),
      team.totalPoints,
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "leaderboard.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Final Leaderboard</CardTitle>
          <CardDescription>Overall standings based on cumulative points from all games.</CardDescription>
        </div>
        <Button onClick={handleExportCsv}>
          <Download className="mr-2 h-4 w-4" />
          Export to CSV
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Team</TableHead>
              {GAMES.map(game => <TableHead key={game}>{game}</TableHead>)}
              <TableHead className="text-right">Total Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankedTeams.map(({ team, totalPoints, rank }) => (
              <TableRow key={team}>
                <TableCell className="font-bold text-lg text-primary">{rank}</TableCell>
                <TableCell className="font-medium">{team}</TableCell>
                {GAMES.map(game => (
                  <TableCell key={game}>{gameResults[game][team].points}</TableCell>
                ))}
                <TableCell className="text-right font-bold text-lg text-primary">{totalPoints}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function AiInsightsDashboard({ gameResults }: { gameResults: GameResults }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<string | null>(null);

  const handleGenerateInsights = () => {
    startTransition(async () => {
      setInsights(null);
      const gameResultsString = GAMES.flatMap(game =>
        TEAMS.map(team => {
          const result = gameResults[game][team];
          const placement = result.final || 'Not Played';
          return `${game}, ${team}, ${placement}`;
        })
      ).join('\n');

      try {
        const result = await getGameInsights({ gameResults: gameResultsString });
        setInsights(result.insights);
      } catch (error) {
        console.error("Failed to get AI insights:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to generate AI insights. Please try again.",
        });
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI-Powered Insights</CardTitle>
        <CardDescription>
          Generate insights and strategic advice based on the current league standings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateInsights} disabled={isPending}>
          {isPending ? 'Generating...' : 'Generate Insights'}
        </Button>
        {isPending && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
            <Skeleton className="h-4 w-[230px]" />
          </div>
        )}
        {insights && (
          <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>Strategic Insights</AlertTitle>
            <AlertDescription>
              <pre className="whitespace-pre-wrap font-sans">{insights}</pre>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
