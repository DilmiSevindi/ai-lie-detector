export type GamePhase = "lobby" | "prompt" | "voting" | "reveal" | "gameover";

export type AuthorType = "human" | "ai" | "bot";

export interface PlayerResponse {
  id: string;
  authorName: string;
  authorType: AuthorType;
  text: string;
  votes: number;
}

export interface RoundPrompt {
  id: number;
  question: string;
  botFallbacks: string[];
}

export interface GameState {
  phase: GamePhase;
  round: number;
  totalRounds: number;
  score: number;
  currentPrompt: RoundPrompt | null;
  responses: PlayerResponse[];
  selectedResponseId: string | null;
}