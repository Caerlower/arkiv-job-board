import React, { createContext, useContext, useState, useCallback } from 'react';

type WalletContextType = {
  isConnected: boolean;
  walletAddress: string | null;
  connect: () => void;
  disconnect: () => void;
};

const WalletContext = createContext<WalletContextType>({
  isConnected: false,
  walletAddress: null,
  connect: () => {},
  disconnect: () => {},
});

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const connect = useCallback(() => {
    // Simulate wallet connection with a fake address
    setWalletAddress('0x' + Math.random().toString(16).slice(2, 10) + '...abcd');
  }, []);

  const disconnect = useCallback(() => {
    setWalletAddress(null);
  }, []);

  return (
    <WalletContext.Provider value={{
      isConnected: !!walletAddress,
      walletAddress,
      connect,
      disconnect,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
