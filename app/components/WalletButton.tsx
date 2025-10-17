'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

export const WalletButton = () => {
  return (
    <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 !hover:from-purple-700 !hover:to-pink-700 !rounded-lg !px-6 !py-3 !font-semibold !transition-all" />
  );
};

export const WalletInfo = () => {
  const { publicKey, connected } = useWallet();

  if (!connected || !publicKey) {
    return null;
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
      <p className="text-sm text-gray-400">Connected Wallet</p>
      <p className="text-white font-mono text-sm mt-1">
        {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
      </p>
    </div>
  );
};
