'use client';

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useGame } from '../lib/useGame';

export const DiceGame = () => {
  const { connected } = useWallet();
  const [betAmount, setBetAmount] = useState('10');
  const [target, setTarget] = useState(50);
  const [overUnder, setOverUnder] = useState<'over' | 'under'>('over');
  const [result, setResult] = useState<{ won: boolean; roll: number; payout: number } | null>(null);

  const CORE_PROGRAM_ID = '11111111111111111111111111111111';
  const GAME_PROGRAM_ID = '22222222222222222222222222222222';

  const { placeBet, resolve, loading, error } = useGame(
    'dice',
    CORE_PROGRAM_ID,
    GAME_PROGRAM_ID
  );

  const winChance = overUnder === 'over' ? (100 - target) : target;
  const multiplier = (98 / winChance).toFixed(2); // 2% house edge

  const handlePlay = async () => {
    setResult(null);

    const signature = await placeBet(parseFloat(betAmount), {
      target,
      overUnder,
    });

    if (!signature) return;

    const gameResult = await resolve();

    if (gameResult) {
      const roll = gameResult.randomValue;
      const won = overUnder === 'over' ? roll > target : roll < target;
      const payout = won ? parseFloat(betAmount) * parseFloat(multiplier) : 0;

      setResult({ won, roll, payout });
    }
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700 shadow-2xl">
      <h2 className="text-3xl font-bold text-white mb-6 text-center">
        🎲 Dice Roll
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

          {/* Target Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Target: {target}
            </label>
            <input
              type="range"
              value={target}
              onChange={(e) => setTarget(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
              min="1"
              max="99"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1</span>
              <span>99</span>
            </div>
          </div>

          {/* Over/Under Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Roll
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setOverUnder('over')}
                className={`py-4 rounded-lg font-semibold transition-all ${
                  overUnder === 'over'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                ⬆️ Over {target}
              </button>
              <button
                onClick={() => setOverUnder('under')}
                className={`py-4 rounded-lg font-semibold transition-all ${
                  overUnder === 'under'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                ⬇️ Under {target}
              </button>
            </div>
          </div>

          {/* Game Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-900/50 rounded-lg">
            <div>
              <p className="text-xs text-gray-400">Win Chance</p>
              <p className="text-lg font-bold text-white">{winChance}%</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Multiplier</p>
              <p className="text-lg font-bold text-purple-400">{multiplier}x</p>
            </div>
          </div>

          {/* Play Button */}
          <button
            onClick={handlePlay}
            disabled={loading || !betAmount}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Rolling...' : 'Roll Dice'}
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
                <p className="text-6xl mb-4 font-bold text-white animate-bounce">
                  {result.roll}
                </p>
                <p className="text-2xl font-bold text-white mb-2">
                  {result.won ? '🎉 You Won!' : '😔 You Lost'}
                </p>
                <p className="text-gray-300">
                  You bet {overUnder} {target}, rolled {result.roll}
                </p>
                {result.won && (
                  <p className="text-green-400 font-bold mt-2">
                    +{result.payout.toFixed(2)} GA
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
