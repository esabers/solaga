import {
  Connection,
  PublicKey,
  Transaction,
  Signer,
  SystemProgram,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAccount,
  getMint,
} from "@solana/spl-token";
import { BN } from "@coral-xyz/anchor";

/**
 * Ga Token Manager
 * Utilities for interacting with the native Ga token
 */
export class GaToken {
  private connection: Connection;
  private mintAddress: PublicKey;

  constructor(connection: Connection, mintAddress: PublicKey) {
    this.connection = connection;
    this.mintAddress = mintAddress;
  }

  /**
   * Get the Ga token mint address
   */
  getMintAddress(): PublicKey {
    return this.mintAddress;
  }

  /**
   * Get user's Ga token balance
   * @param owner Owner's public key
   * @returns Token balance
   */
  async getBalance(owner: PublicKey): Promise<BN> {
    try {
      const tokenAccount = await this.getAssociatedTokenAccount(owner);
      const accountInfo = await getAccount(this.connection, tokenAccount);
      return new BN(accountInfo.amount.toString());
    } catch (error) {
      // Account doesn't exist
      return new BN(0);
    }
  }

  /**
   * Get or create associated token account
   * @param owner Owner's public key
   * @returns Token account address
   */
  async getAssociatedTokenAccount(owner: PublicKey): Promise<PublicKey> {
    return await getAssociatedTokenAddress(
      this.mintAddress,
      owner,
      false,
      TOKEN_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID
    );
  }

  /**
   * Create associated token account if it doesn't exist
   * @param payer Account paying for creation
   * @param owner Token account owner
   * @returns Transaction instruction or null if exists
   */
  async createAssociatedTokenAccountIfNeeded(
    payer: PublicKey,
    owner: PublicKey
  ): Promise<Transaction | null> {
    const associatedToken = await this.getAssociatedTokenAccount(owner);

    try {
      await getAccount(this.connection, associatedToken);
      return null; // Account exists
    } catch {
      // Account doesn't exist, create it
      const transaction = new Transaction().add(
        createAssociatedTokenAccountInstruction(
          payer,
          associatedToken,
          owner,
          this.mintAddress,
          TOKEN_PROGRAM_ID,
          ASSOCIATED_TOKEN_PROGRAM_ID
        )
      );
      return transaction;
    }
  }

  /**
   * Transfer Ga tokens
   * @param from Source token account
   * @param to Destination token account
   * @param owner Owner of source account
   * @param amount Amount to transfer
   * @returns Transaction
   */
  async transfer(
    from: PublicKey,
    to: PublicKey,
    owner: PublicKey,
    amount: BN
  ): Promise<Transaction> {
    const transaction = new Transaction().add(
      createTransferInstruction(
        from,
        to,
        owner,
        BigInt(amount.toString()),
        [],
        TOKEN_PROGRAM_ID
      )
    );
    return transaction;
  }

  /**
   * Get mint info (decimals, supply, etc.)
   */
  async getMintInfo() {
    return await getMint(this.connection, this.mintAddress);
  }

  /**
   * Convert token amount to UI amount (accounting for decimals)
   * @param amount Raw token amount
   * @param decimals Token decimals
   * @returns UI amount as string
   */
  static toUIAmount(amount: BN, decimals: number): string {
    const divisor = new BN(10).pow(new BN(decimals));
    const whole = amount.div(divisor);
    const remainder = amount.mod(divisor);
    const remainderStr = remainder.toString().padStart(decimals, "0");
    return `${whole.toString()}.${remainderStr}`;
  }

  /**
   * Convert UI amount to raw token amount
   * @param uiAmount UI amount as string
   * @param decimals Token decimals
   * @returns Raw token amount
   */
  static fromUIAmount(uiAmount: string, decimals: number): BN {
    const [whole, fraction = ""] = uiAmount.split(".");
    const paddedFraction = fraction.padEnd(decimals, "0").slice(0, decimals);
    const amountStr = whole + paddedFraction;
    return new BN(amountStr);
  }

  /**
   * Format token amount for display
   * @param amount Raw token amount
   * @param decimals Token decimals
   * @param maxDecimals Maximum decimals to show
   * @returns Formatted string
   */
  static formatAmount(
    amount: BN,
    decimals: number,
    maxDecimals: number = 2
  ): string {
    const uiAmount = this.toUIAmount(amount, decimals);
    const [whole, fraction] = uiAmount.split(".");
    const truncatedFraction = fraction.slice(0, maxDecimals);
    return truncatedFraction === "0".repeat(maxDecimals)
      ? whole
      : `${whole}.${truncatedFraction}`;
  }
}

/**
 * Token utilities for the platform
 */
export const TokenUtils = {
  /**
   * Calculate platform fee
   * @param amount Transaction amount
   * @param feePercentage Fee percentage (e.g., 1 for 1%)
   * @returns Fee amount
   */
  calculateFee(amount: BN, feePercentage: number): BN {
    return amount.mul(new BN(feePercentage * 100)).div(new BN(10000));
  },

  /**
   * Calculate amount after fee
   * @param amount Original amount
   * @param feePercentage Fee percentage
   * @returns Amount minus fee
   */
  calculateAmountAfterFee(amount: BN, feePercentage: number): BN {
    const fee = this.calculateFee(amount, feePercentage);
    return amount.sub(fee);
  },

  /**
   * Check if user has sufficient balance
   * @param balance User's balance
   * @param required Required amount
   * @returns Whether user has enough
   */
  hasSufficientBalance(balance: BN, required: BN): boolean {
    return balance.gte(required);
  },
};
