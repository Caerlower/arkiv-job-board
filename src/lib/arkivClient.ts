/**
 * Arkiv clients — public (read) and wallet (write) for Kaolin testnet.
 * Follows ArkEve patterns: wallet client uses browser provider for signing.
 */
import { createPublicClient, createWalletClient, http, custom } from '@arkiv-network/sdk';
import { kaolin } from '@arkiv-network/sdk/chains';
import type { Connector } from 'wagmi';
import type { EIP1193Provider } from 'viem';

export const KAOLIN_RPC = 'https://kaolin.hoodi.arkiv.network/rpc';
export const KAOLIN_EXPLORER = 'https://explorer.kaolin.hoodi.arkiv.network';

/** Public client for read-only queries (no wallet needed). */
export const publicClient = createPublicClient({
  chain: kaolin,
  transport: http(KAOLIN_RPC),
});

/**
 * Create Arkiv wallet client from wagmi connector.
 * Uses the browser wallet provider for signing — transactions are signed in MetaMask etc.
 */
export async function getArkivWalletClient(
  connector: Connector,
  address: `0x${string}`,
) {
  const provider = (await connector.getProvider()) as EIP1193Provider;

  return createWalletClient({
    chain: kaolin,
    transport: custom(provider),
    account: address,
  });
}
