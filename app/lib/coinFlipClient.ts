import { Connection, PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, BN, web3 } from '@coral-xyz/anchor';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';

// Program ID (update after deployment)
export const PROGRAM_ID = new PublicKey('2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1');
export const GA_TOKEN_MINT = new PublicKey('9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH');

/**
 * Get the pool PDA
 */
export function getPoolPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('pool')],
    PROGRAM_ID
  );
}

/**
 * Get bet PDA for a player
 */
export function getBetPDA(player: PublicKey, gameNumber: number): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('bet'),
      player.toBuffer(),
      Buffer.from(new BN(gameNumber).toArray('le', 8))
    ],
    PROGRAM_ID
  );
}

/**
 * Initialize the pool (one-time setup)
 */
export async function initializePool(
  connection: Connection,
  provider: AnchorProvider,
): Promise<string> {
  const [poolPDA] = getPoolPDA();

  const tx = new Transaction().add(
    // Add instruction to initialize pool
    // This needs the actual IDL, but structure is:
    {
      keys: [
        { pubkey: poolPDA, isSigner: false, isWritable: true },
        { pubkey: provider.wallet.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: PROGRAM_ID,
      data: Buffer.from([/* initialize_pool instruction data */]),
    }
  );

  const signature = await provider.sendAndConfirm(tx);
  return signature;
}

/**
 * Place a bet
 */
export async function placeBet(
  connection: Connection,
  provider: AnchorProvider,
  amount: number, // in GA tokens (not lamports)
  choice: number, // 0 = heads, 1 = tails
): Promise<{ signature: string; betPDA: PublicKey }> {
  const player = provider.wallet.publicKey;
  const [poolPDA] = getPoolPDA();

  // Get player's token account
  const playerTokenAccount = await getAssociatedTokenAddress(
    GA_TOKEN_MINT,
    player
  );

  // Get pool's token account (escrow)
  const escrowTokenAccount = await getAssociatedTokenAddress(
    GA_TOKEN_MINT,
    poolPDA,
    true // Allow PDA owner
  );

  // Fetch pool to get games_played count
  const poolAccountInfo = await connection.getAccountInfo(poolPDA);
  if (!poolAccountInfo) {
    throw new Error('Pool not initialized');
  }

  // Parse games_played from pool account (offset 40, u64)
  const gamesPlayed = Number(poolAccountInfo.data.readBigUInt64LE(40));

  // Get bet PDA
  const [betPDA] = getBetPDA(player, gamesPlayed);

  // Convert amount to lamports (9 decimals)
  const amountLamports = new BN(amount * 1_000_000_000);

  // Build transaction
  const tx = new Transaction();

  // Add place_bet instruction
  // Format: [instruction_discriminator(8), amount(8), choice(1)]
  const data = Buffer.alloc(17);
  data.writeBigUInt64LE(BigInt('0x' + 'place_bet_hash'.substring(0, 16)), 0); // Placeholder
  data.writeBigUInt64LE(BigInt(amountLamports.toString()), 8);
  data.writeUInt8(choice, 16);

  tx.add({
    keys: [
      { pubkey: poolPDA, isSigner: false, isWritable: true },
      { pubkey: betPDA, isSigner: false, isWritable: true },
      { pubkey: player, isSigner: true, isWritable: true },
      { pubkey: playerTokenAccount, isSigner: false, isWritable: true },
      { pubkey: escrowTokenAccount, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    programId: PROGRAM_ID,
    data,
  });

  const signature = await provider.sendAndConfirm(tx);

  return { signature, betPDA };
}

/**
 * Resolve a bet
 */
export async function resolveBet(
  connection: Connection,
  provider: AnchorProvider,
  betPDA: PublicKey,
): Promise<{ signature: string; won: boolean; result: number }> {
  const player = provider.wallet.publicKey;
  const [poolPDA] = getPoolPDA();

  // Get accounts
  const playerTokenAccount = await getAssociatedTokenAddress(
    GA_TOKEN_MINT,
    player
  );

  const escrowTokenAccount = await getAssociatedTokenAddress(
    GA_TOKEN_MINT,
    poolPDA,
    true
  );

  // Build transaction
  const tx = new Transaction();

  // Add resolve_bet instruction
  const data = Buffer.alloc(8);
  data.writeBigUInt64LE(BigInt('0x' + 'resolve_bet_hash'.substring(0, 16)), 0);

  tx.add({
    keys: [
      { pubkey: poolPDA, isSigner: false, isWritable: true },
      { pubkey: betPDA, isSigner: false, isWritable: true },
      { pubkey: player, isSigner: false, isWritable: false },
      { pubkey: playerTokenAccount, isSigner: false, isWritable: true },
      { pubkey: escrowTokenAccount, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ],
    programId: PROGRAM_ID,
    data,
  });

  const signature = await provider.sendAndConfirm(tx);

  // Parse bet account to see if won
  const betAccountInfo = await connection.getAccountInfo(betPDA);
  if (!betAccountInfo) {
    throw new Error('Bet not found');
  }

  // Parse bet account
  // Layout: player(32), amount(8), choice(1), slot(8), resolved(1), won(1), bump(1)
  const won = betAccountInfo.data.readUInt8(50) === 1;
  const choice = betAccountInfo.data.readUInt8(40);

  return { signature, won, result: choice };
}

/**
 * Get bet info
 */
export async function getBetInfo(
  connection: Connection,
  betPDA: PublicKey,
): Promise<{
  player: PublicKey;
  amount: number;
  choice: number;
  resolved: boolean;
  won: boolean;
} | null> {
  const accountInfo = await connection.getAccountInfo(betPDA);
  if (!accountInfo) return null;

  const data = accountInfo.data;

  return {
    player: new PublicKey(data.slice(8, 40)),
    amount: Number(data.readBigUInt64LE(40)) / 1_000_000_000,
    choice: data.readUInt8(48),
    resolved: data.readUInt8(57) === 1,
    won: data.readUInt8(58) === 1,
  };
}

/**
 * Get pool stats
 */
export async function getPoolStats(
  connection: Connection,
): Promise<{
  authority: PublicKey;
  totalWagered: number;
  totalPaidOut: number;
  gamesPlayed: number;
} | null> {
  const [poolPDA] = getPoolPDA();
  const accountInfo = await connection.getAccountInfo(poolPDA);
  if (!accountInfo) return null;

  const data = accountInfo.data;

  return {
    authority: new PublicKey(data.slice(8, 40)),
    totalWagered: Number(data.readBigUInt64LE(40)) / 1_000_000_000,
    totalPaidOut: Number(data.readBigUInt64LE(48)) / 1_000_000_000,
    gamesPlayed: Number(data.readBigUInt64LE(56)),
  };
}
