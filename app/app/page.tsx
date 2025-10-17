'use client';

import { useState } from 'react';
import { WalletButton } from '../components/WalletButton';
import { TokenBalance } from '../components/TokenBalance';
import { CoinFlipGame } from '../components/CoinFlipGame';
import { DiceGame } from '../components/DiceGame';

// Ga Token Mint Address (Devnet)
const GA_TOKEN_MINT = '9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH';

export default function Home() {
  const [activeGame, setActiveGame] = useState<'coinflip' | 'dice'>('coinflip');

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 backdrop-blur-sm bg-gray-900/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-4xl">🎰</span>
            <div>
              <h1 className="text-2xl font-bold text-white">Solaga</h1>
              <p className="text-xs text-gray-400">Provably Fair Gaming</p>
            </div>
          </div>
          <WalletButton />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-white mb-4">
            Build & Play Casino Games on Solana
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Create provably fair games using our SDK or play community-built games
            with verifiable randomness
          </p>
        </div>

        {/* Token Balance */}
        <div className="max-w-md mx-auto mb-8">
          <TokenBalance mintAddress={GA_TOKEN_MINT} />
        </div>

        {/* Game Selector */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setActiveGame('coinflip')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeGame === 'coinflip'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-105 shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              🪙 Coin Flip
            </button>
            <button
              onClick={() => setActiveGame('dice')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeGame === 'dice'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-105 shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              🎲 Dice Roll
            </button>
          </div>
        </div>

        {/* Active Game */}
        <div className="max-w-2xl mx-auto">
          {activeGame === 'coinflip' ? <CoinFlipGame /> : <DiceGame />}
        </div>

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-xl font-bold text-white mb-2">
              Provably Fair
            </h3>
            <p className="text-gray-400">
              All games use verifiable randomness on-chain. Results can't be manipulated.
            </p>
          </div>

          <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="text-4xl mb-4">🛠️</div>
            <h3 className="text-xl font-bold text-white mb-2">
              Build Your Own
            </h3>
            <p className="text-gray-400">
              Use our SDK to create custom games. No need to handle randomness or token logic.
            </p>
          </div>

          <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-white mb-2">
              Fast & Cheap
            </h3>
            <p className="text-gray-400">
              Powered by Solana. Sub-second transactions with minimal fees.
            </p>
          </div>
        </div>

        {/* Developer CTA */}
        <div className="mt-16 max-w-3xl mx-auto bg-gradient-to-r from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-xl p-8 border border-purple-500/30">
          <h3 className="text-3xl font-bold text-white mb-4 text-center">
            Ready to Build?
          </h3>
          <p className="text-gray-300 text-center mb-6">
            Start creating your own casino games with our developer SDK
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="https://github.com/yourusername/solaga"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-purple-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all"
            >
              📚 View Documentation
            </a>
            <a
              href="https://github.com/yourusername/solaga/tree/main/sdk"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-all border border-gray-600"
            >
              🚀 SDK Quick Start
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-gray-400">
          <p>Built on Solana • Powered by verifiable randomness</p>
          <p className="text-sm mt-2">© 2025 Solaga. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
