import { Connection, PublicKey, Transaction, Signer } from "@solana/web3.js";
import { Program, AnchorProvider, BN } from "@coral-xyz/anchor";
import { GameConfig, GameResult, PlayerState } from "./types";
import { VerifiableRandomness } from "./randomness";

/**
 * Base class for all games on the Solaga platform
 * Extend this class to create custom games
 */
export abstract class SolagaGame {
  protected connection: Connection;
  protected provider: AnchorProvider;
  protected config: GameConfig;
  protected randomness: VerifiableRandomness;
  protected coreProgram: PublicKey;

  constructor(
    connection: Connection,
    provider: AnchorProvider,
    config: GameConfig,
    coreProgramId: PublicKey
  ) {
    this.connection = connection;
    this.provider = provider;
    this.config = config;
    this.coreProgram = coreProgramId;
    this.randomness = new VerifiableRandomness(
      connection,
      provider,
      coreProgramId
    );
  }

  /**
   * Initialize a new game instance
   * Called once when deploying a new game
   */
  abstract initialize(): Promise<string>;

  /**
   * Place a bet and start a game round
   * @param betAmount Amount to wager in Ga tokens
   * @param gameParams Game-specific parameters (e.g., roulette number, coin side)
   * @returns Transaction signature
   */
  abstract placeBet(betAmount: BN, gameParams: any): Promise<string>;

  /**
   * Resolve the game and determine outcome
   * @returns Game result including payout
   */
  abstract resolve(): Promise<GameResult>;

  /**
   * Get player's state in this game
   * @param player Player's public key
   * @returns Player state
   */
  async getPlayerState(player: PublicKey): Promise<PlayerState> {
    // TODO: Implement fetching from on-chain account
    return {
      player,
      totalWagered: new BN(0),
      totalWon: new BN(0),
      gamesPlayed: 0,
    };
  }

  /**
   * Get game configuration
   */
  getConfig(): GameConfig {
    return this.config;
  }

  /**
   * Validate bet amount is within limits
   * @param betAmount Amount to validate
   * @returns Whether bet is valid
   */
  protected validateBet(betAmount: BN): boolean {
    return (
      betAmount.gte(this.config.minBet) && betAmount.lte(this.config.maxBet)
    );
  }

  /**
   * Calculate payout based on win amount and house edge
   * @param winAmount Base win amount
   * @returns Actual payout after house edge
   */
  protected calculatePayout(winAmount: BN): BN {
    const houseEdgeMultiplier = 100 - this.config.houseEdge;
    return winAmount.mul(new BN(houseEdgeMultiplier)).div(new BN(100));
  }
}

/**
 * Example: Coin Flip Game
 * Simple 50/50 game implementation
 */
export class CoinFlipGame extends SolagaGame {
  private currentBet?: {
    amount: BN;
    side: "heads" | "tails";
    player: PublicKey;
  };

  async initialize(): Promise<string> {
    console.log("Initializing Coin Flip game");
    // TODO: Call program initialization
    return "init_signature";
  }

  async placeBet(betAmount: BN, gameParams: { side: "heads" | "tails" }): Promise<string> {
    if (!this.validateBet(betAmount)) {
      throw new Error("Bet amount outside allowed range");
    }

    this.currentBet = {
      amount: betAmount,
      side: gameParams.side,
      player: this.provider.wallet.publicKey,
    };

    console.log(`Placed bet: ${betAmount.toString()} on ${gameParams.side}`);

    // TODO: Submit transaction to program
    return "bet_signature";
  }

  async resolve(): Promise<GameResult> {
    if (!this.currentBet) {
      throw new Error("No active bet");
    }

    // Request randomness
    const randomnessReq = await this.randomness.requestRandomness({
      player: this.currentBet.player,
      game: this.config.programId,
      betAmount: this.currentBet.amount,
      minValue: 0,
      maxValue: 1,
    });

    // Get random result (0 = heads, 1 = tails)
    const randomResult = await randomnessReq.getResult();
    const outcome = randomResult.value === 0 ? "heads" : "tails";
    const won = outcome === this.currentBet.side;

    const payout = won
      ? this.calculatePayout(this.currentBet.amount.mul(new BN(2)))
      : new BN(0);

    return {
      won,
      payout,
      randomValue: randomResult.value,
      gameData: { outcome, playerChoice: this.currentBet.side },
      signature: randomnessReq.signature,
    };
  }
}

/**
 * Example: Dice Game
 * Roll a number between 1-100, player chooses over/under a target
 */
export class DiceGame extends SolagaGame {
  private currentBet?: {
    amount: BN;
    target: number;
    overUnder: "over" | "under";
    player: PublicKey;
  };

  async initialize(): Promise<string> {
    console.log("Initializing Dice game");
    return "init_signature";
  }

  async placeBet(
    betAmount: BN,
    gameParams: { target: number; overUnder: "over" | "under" }
  ): Promise<string> {
    if (!this.validateBet(betAmount)) {
      throw new Error("Bet amount outside allowed range");
    }

    if (gameParams.target < 1 || gameParams.target > 99) {
      throw new Error("Target must be between 1 and 99");
    }

    this.currentBet = {
      amount: betAmount,
      target: gameParams.target,
      overUnder: gameParams.overUnder,
      player: this.provider.wallet.publicKey,
    };

    console.log(
      `Placed bet: ${betAmount.toString()} on ${gameParams.overUnder} ${
        gameParams.target
      }`
    );

    return "bet_signature";
  }

  async resolve(): Promise<GameResult> {
    if (!this.currentBet) {
      throw new Error("No active bet");
    }

    // Request randomness for 1-100
    const randomnessReq = await this.randomness.requestRandomness({
      player: this.currentBet.player,
      game: this.config.programId,
      betAmount: this.currentBet.amount,
      minValue: 1,
      maxValue: 100,
    });

    const randomResult = await randomnessReq.getResult();
    const roll = randomResult.value;

    let won = false;
    if (this.currentBet.overUnder === "over") {
      won = roll > this.currentBet.target;
    } else {
      won = roll < this.currentBet.target;
    }

    // Calculate payout based on probability
    const winChance =
      this.currentBet.overUnder === "over"
        ? (100 - this.currentBet.target) / 100
        : this.currentBet.target / 100;

    const multiplier = 1 / winChance;
    const payout = won
      ? this.calculatePayout(
          this.currentBet.amount.mul(new BN(Math.floor(multiplier * 100))).div(new BN(100))
        )
      : new BN(0);

    return {
      won,
      payout,
      randomValue: roll,
      gameData: {
        roll,
        target: this.currentBet.target,
        overUnder: this.currentBet.overUnder,
      },
      signature: randomnessReq.signature,
    };
  }
}
