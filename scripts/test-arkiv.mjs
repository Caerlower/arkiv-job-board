#!/usr/bin/env node
/**
 * Quick Arkiv connectivity test - verifies we can read from Kaolin.
 * Run: node scripts/test-arkiv.mjs
 */
import { createPublicClient, http } from '@arkiv-network/sdk';
import { kaolin } from '@arkiv-network/sdk/chains';
import { eq } from '@arkiv-network/sdk/query';

const rpcUrl = 'https://kaolin.hoodi.arkiv.network/rpc';

async function main() {
  console.log('Testing Arkiv connectivity...');
  console.log('RPC:', rpcUrl);

  const client = createPublicClient({
    chain: kaolin,
    transport: http(rpcUrl),
  });

  try {
    // Try to fetch jobs (app=arkiv-jobs, type=job)
    const result = await client
      .buildQuery()
      .where([eq('app', 'arkiv-jobs'), eq('type', 'job')])
      .withPayload(true)
      .withAttributes(true)
      .fetch();
    console.log('✓ Read OK - found', result.entities.length, 'arkiv-jobs job(s)');
  } catch (err) {
    console.error('✗ Read failed:', err.message);
    process.exit(1);
  }

  try {
    // Try getEntityCount as a simple RPC check
    const count = await client.getEntityCount();
    console.log('✓ getEntityCount OK - total entities:', count);
  } catch (err) {
    console.log('  getEntityCount:', err.message);
  }

  console.log('\nArkiv read path is working. Writes (create company/job) require wallet + may need backend proxy if browser RPC is blocked.');
}

main();
