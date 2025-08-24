'use server';
/**
 * @fileOverview An AI agent providing insights from game result trends and potential strategic decisions.
 *
 * - getGameInsights - A function that generates game insights.
 * - GameInsightsInput - The input type for the getGameInsights function.
 * - GameInsightsOutput - The return type for the getGameInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GameInsightsInputSchema = z.object({
  gameResults: z
    .string()
    .describe(
      'A string containing the game results data. Each game result should be on a new line, with comma-separated values: game name, team, placement (1st, 2nd, 3rd, Eliminated).'
    ),
  teamStrategies: z
    .string()
    .optional()
    .describe('Optional: Information about the teams and their known strategies.'),
});
export type GameInsightsInput = z.infer<typeof GameInsightsInputSchema>;

const GameInsightsOutputSchema = z.object({
  insights: z.string().describe('Insights and potential strategic decisions based on the game results.'),
});
export type GameInsightsOutput = z.infer<typeof GameInsightsOutputSchema>;

export async function getGameInsights(input: GameInsightsInput): Promise<GameInsightsOutput> {
  return gameInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gameInsightsPrompt',
  input: {schema: GameInsightsInputSchema},
  output: {schema: GameInsightsOutputSchema},
  prompt: `You are an AI assistant that analyzes game results and provides insights and potential strategic decisions.

Analyze the following game results to identify trends, strengths, weaknesses, and potential strategic decisions for each team.

Game Results:
{{gameResults}}

{{#if teamStrategies}}
Team Strategies:
{{teamStrategies}}
{{/if}}

Provide detailed insights and suggestions, focusing on how teams can improve their performance in future games.

Format your response as a well-structured report.
`, 
});

const gameInsightsFlow = ai.defineFlow(
  {
    name: 'gameInsightsFlow',
    inputSchema: GameInsightsInputSchema,
    outputSchema: GameInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
