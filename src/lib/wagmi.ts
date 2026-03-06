/**
 * Wagmi config - Kaolin chain (Arkiv testnet) defined manually.
 * We'll add Arkiv SDK back step by step.
 */
import { defineChain } from 'viem';
import { http, createConfig } from 'wagmi';
import { injected } from 'wagmi/connectors';

// Kaolin - Arkiv testnet (defined without @arkiv-network/sdk)
const kaolin = defineChain({
  id: 60138453025,
  name: 'Kaolin',
  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://kaolin.hoodi.arkiv.network/rpc'] },
  },
  blockExplorers: {
    default: { name: 'Blockscout', url: 'https://kaolin.hoodi.arkiv.network' },
  },
});

export const config = createConfig({
  chains: [kaolin],
  transports: {
    [kaolin.id]: http('https://kaolin.hoodi.arkiv.network/rpc'),
  },
  connectors: [
    injected({
      chains: [kaolin],
    }),
  ],
  ssr: false,
});
