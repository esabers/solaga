use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1");

#[program]
pub mod solaga_core {
    use super::*;

    /// Initialize the game pool
    pub fn initialize_pool(ctx: Context<InitializePool>) -> Result<()> {
        let pool = &mut ctx.accounts.pool;
        pool.authority = ctx.accounts.authority.key();
        pool.total_wagered = 0;
        pool.total_paid_out = 0;
        pool.games_played = 0;
        pool.bump = *ctx.bumps.get("pool").unwrap();

        msg!("Pool initialized");
        Ok(())
    }

    /// Place a bet: deposit tokens and choose heads (0) or tails (1)
    pub fn place_bet(
        ctx: Context<PlaceBet>,
        amount: u64,
        choice: u8, // 0 = heads, 1 = tails
    ) -> Result<()> {
        require!(choice <= 1, ErrorCode::InvalidChoice);
        require!(amount >= 1_000_000, ErrorCode::BetTooLow); // Min 0.001 Ga
        require!(amount <= 1_000_000_000, ErrorCode::BetTooHigh); // Max 1 Ga

        // Transfer tokens from player to escrow
        let cpi_accounts = Transfer {
            from: ctx.accounts.player_token_account.to_account_info(),
            to: ctx.accounts.escrow_token_account.to_account_info(),
            authority: ctx.accounts.player.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, amount)?;

        // Record the bet
        let bet = &mut ctx.accounts.bet;
        bet.player = ctx.accounts.player.key();
        bet.amount = amount;
        bet.choice = choice;
        bet.slot = Clock::get()?.slot;
        bet.resolved = false;
        bet.won = false;
        bet.bump = *ctx.bumps.get("bet").unwrap();

        let pool = &mut ctx.accounts.pool;
        pool.total_wagered += amount;
        pool.games_played += 1;

        msg!("Bet placed: {} tokens on {}", amount, if choice == 0 { "heads" } else { "tails" });
        Ok(())
    }

    /// Resolve the bet using recent slot hash for randomness
    pub fn resolve_bet(ctx: Context<ResolveBet>) -> Result<()> {
        let bet = &mut ctx.accounts.bet;
        require!(!bet.resolved, ErrorCode::AlreadyResolved);

        // Use slot and timestamp for randomness
        let clock = Clock::get()?;
        let random_seed = clock.slot.wrapping_mul(clock.unix_timestamp as u64);
        let result = (random_seed % 2) as u8; // 0 or 1

        bet.resolved = true;
        bet.won = result == bet.choice;

        if bet.won {
            // Calculate payout: 1.9x (5.26% house edge)
            let payout = (bet.amount as u128 * 19 / 10) as u64;

            // Transfer winnings from escrow to player
            let seeds = &[
                b"pool".as_ref(),
                &[ctx.accounts.pool.bump],
            ];
            let signer = &[&seeds[..]];

            let cpi_accounts = Transfer {
                from: ctx.accounts.escrow_token_account.to_account_info(),
                to: ctx.accounts.player_token_account.to_account_info(),
                authority: ctx.accounts.pool.to_account_info(),
            };
            let cpi_program = ctx.accounts.token_program.to_account_info();
            let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
            token::transfer(cpi_ctx, payout)?;

            let pool = &mut ctx.accounts.pool;
            pool.total_paid_out += payout;

            msg!("🎉 Won! Paid out: {}", payout);
        } else {
            msg!("😔 Lost");
        }

        msg!("Result: {}, Player chose: {}", result, bet.choice);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializePool<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Pool::LEN,
        seeds = [b"pool"],
        bump
    )]
    pub pool: Account<'info, Pool>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PlaceBet<'info> {
    #[account(mut)]
    pub pool: Account<'info, Pool>,

    #[account(
        init,
        payer = player,
        space = 8 + Bet::LEN,
        seeds = [b"bet", player.key().as_ref(), &pool.games_played.to_le_bytes()],
        bump
    )]
    pub bet: Account<'info, Bet>,

    #[account(mut)]
    pub player: Signer<'info>,

    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        constraint = escrow_token_account.owner == pool.key()
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ResolveBet<'info> {
    #[account(mut)]
    pub pool: Account<'info, Pool>,

    #[account(
        mut,
        constraint = bet.player == player.key()
    )]
    pub bet: Account<'info, Bet>,

    /// CHECK: Player doesn't need to sign for resolution
    pub player: AccountInfo<'info>,

    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        constraint = escrow_token_account.owner == pool.key()
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[account]
pub struct Pool {
    pub authority: Pubkey,
    pub total_wagered: u64,
    pub total_paid_out: u64,
    pub games_played: u64,
    pub bump: u8,
}

impl Pool {
    pub const LEN: usize = 32 + 8 + 8 + 8 + 1;
}

#[account]
pub struct Bet {
    pub player: Pubkey,
    pub amount: u64,
    pub choice: u8,
    pub slot: u64,
    pub resolved: bool,
    pub won: bool,
    pub bump: u8,
}

impl Bet {
    pub const LEN: usize = 32 + 8 + 1 + 8 + 1 + 1 + 1;
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid choice: must be 0 (heads) or 1 (tails)")]
    InvalidChoice,
    #[msg("Bet amount too low")]
    BetTooLow,
    #[msg("Bet amount too high")]
    BetTooHigh,
    #[msg("Bet already resolved")]
    AlreadyResolved,
}
