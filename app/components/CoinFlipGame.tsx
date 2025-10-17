'use client';

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useGame } from '../lib/useGame';

export const CoinFlipGame = () => {
  const { connected } = useWallet();
  const [betAmount, setBetAmount] = useState('10');
  const [choice, setChoice] = useState<'heads' | 'tails'>('heads');
  const [result, setResult] = useState<{ won: boolean; outcome: string } | null>(null);

  // TODO: Replace with actual program IDs
  const CORE_PROGRAM_ID = '11111111111111111111111111111111';
  const GAME_PROGRAM_ID = '22222222222222222222222222222222';

  const { placeBet, resolve, loading, error } = useGame(
    'coinflip',
    CORE_PROGRAM_ID,
    GAME_PROGRAM_ID
  );

  const handlePlay = async () => {
    setResult(null);

    // Place bet
    const signature = await placeBet(parseFloat(betAmount), { side: choice });

    if (!signature) return;

    // Resolve game
    const gameResult = await resolve();

    if (gameResult) {
      const outcome = gameResult.randomValue === 0 ? 'heads' : 'tails';
      setResult({
        won: gameResult.won,
        outcome,
      });
    }
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700 shadow-2xl">
      <h2 className="text-3xl font-bold text-white mb-6 text-center">
        🪙 Coin Flip
      </h2>

      {!connected ? (
        <div className="text-center py-8">
          <p className="text-gray-400">Connect your wallet to play</p>
        </div>
      ) : (
        <>
          {/* Bet Amount */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bet Amount (GA)
            </label>
            <input
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              min="1"
              step="0.1"
            />
          </div>

          {/* Choice Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Choose Side
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setChoice('heads')}
                className={`py-4 rounded-lg font-semibold transition-all ${
                  choice === 'heads'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                👑 Heads
              </button>
              <button
                onClick={() => setChoice('tails')}
                className={`py-4 rounded-lg font-semibold transition-all ${
                  choice === 'tails'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                🎯 Tails
              </button>
            </div>
          </div>

          {/* Play Button */}
          <button
            onClick={handlePlay}
            disabled={loading || !betAmount}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Playing...' : 'Flip Coin'}
          </button>

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-900/50 border border-red-500 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Result Display */}
          {result && (
            <div
              className={`mt-6 p-6 rounded-lg border-2 ${
                result.won
                  ? 'bg-green-900/50 border-green-500'
                  : 'bg-red-900/50 border-red-500'
              }`}
            >
              <div className="text-center">
                <p className="text-4xl mb-2">
                  {result.outcome === 'heads' ? '👑' : '🎯'}
                </p>
                <p className="text-2xl font-bold text-white mb-2">
                  {result.won ? '🎉 You Won!' : '😔 You Lost'}
                </p>
                <p className="text-gray-300">
                  The coin landed on: <span className="font-semibold">{result.outcome}</span>
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
