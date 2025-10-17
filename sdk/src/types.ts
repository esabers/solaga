import { PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";

/**
 * Configuration for a game instance
 */
export interface GameConfig {
  /** Program ID of the game */
  programId: PublicKey;
  /** Minimum bet amount in Ga tokens */
  minBet: BN;
  /** Maximum bet amount in Ga tokens */
  maxBet: BN;
  /** House edge percentage (e.g., 2 = 2%) */
  houseEdge: number;
  /** Game-specific parameters */
  gameParams?: Record<string, any>;
}

/**
 * Result of a game round
 */
export interface GameResult {
  /** Whether the player won */
  won: boolean;
  /** Payout amount in Ga tokens */
  payout: BN;
  /** Random number used (if applicable) */
  randomValue?: number;
  /** Additional game-specific data */
  gameData?: Record<string, any>;
  /** Transaction signature */
  signature: string;
}

/**
 * Request for verifiable randomness
 */
export interface RandomnessRequest {
  /** Player's public key */
  player: PublicKey;
  /** Game instance public key */
  game: PublicKey;
  /** Bet amount */
  betAmount: BN;
  /** Minimum random value (inclusive) */
  minValue: number;
  /** Maximum random value (inclusive) */
  maxValue: number;
}

/**
 * Result from verifiable randomness oracle
 */
export interface RandomnessResult {
  /** The random value generated */
  value: number;
  /** Proof of randomness (for verification) */
  proof: Buffer;
  /** Timestamp of generation */
  timestamp: number;
}

/**
 * Player's game state
 */
export interface PlayerState {
  /** Player's public key */
  player: PublicKey;
  /** Total wagered amount */
  totalWagered: BN;
  /** Total won amount */
  totalWon: BN;
  /** Number of games played */
  gamesPlayed: number;
  /** Current game state (if in progress) */
  currentGame?: {
    gameId: PublicKey;
    betAmount: BN;
    startTime: number;
  };
}

/**
 * Platform treasury state
 */
export interface TreasuryState {
  /** Total platform fees collected */
  totalFees: BN;
  /** Total liquidity in pool */
  totalLiquidity: BN;
  /** Number of active games */
  activeGames: number;
}
