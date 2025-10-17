'use client';

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { useEffect, useState } from 'react';
import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token';

interface TokenBalanceProps {
  mintAddress: string; // Ga token mint address
}

export const TokenBalance = ({ mintAddress }: TokenBalanceProps) => {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState<string>('0');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!connected || !publicKey) {
      setBalance('0');
      return;
    }

    const fetchBalance = async () => {
      setLoading(true);
      try {
        const mint = new PublicKey(mintAddress);
        const tokenAccount = await getAssociatedTokenAddress(mint, publicKey);

        try {
          const accountInfo = await getAccount(connection, tokenAccount);
          // Convert lamports to tokens (assuming 9 decimals)
          const tokenBalance = Number(accountInfo.amount) / 1e9;
          setBalance(tokenBalance.toFixed(2));
        } catch (error) {
          // Token account doesn't exist
          setBalance('0');
        }
      } catch (error) {
        console.error('Error fetching token balance:', error);
        setBalance('0');
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();

    // Poll for balance updates every 10 seconds
    const interval = setInterval(fetchBalance, 10000);

    return () => clearInterval(interval);
  }, [connection, publicKey, connected, mintAddress]);

  if (!connected) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-lg p-6 border border-purple-500/30">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">Ga Token Balance</p>
          <p className="text-3xl font-bold text-white">
            {loading ? (
              <span className="animate-pulse">...</span>
            ) : (
              <>
                {balance} <span className="text-lg text-purple-400">GA</span>
              </>
            )}
          </p>
        </div>
        <div className="text-4xl">🎲</div>
      </div>
    </div>
  );
};
