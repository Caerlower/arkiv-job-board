import { useAccount, useDisconnect } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';

export function useWallet() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { openConnectModal } = useConnectModal();

  return {
    isConnected: !!isConnected,
    walletAddress: address ?? null,
    connect: () => openConnectModal?.(),
    disconnect: () => disconnect(),
  };
}
