/**
 * API tests - Arkiv only. Read tests hit real Arkiv; create tests skipped (need wallet + network).
 */
import { describe, it, expect } from 'vitest';
import * as api from './api';

describe('api (Arkiv)', () => {
  it('getJobs returns array from Arkiv (or [] on error)', async () => {
    const jobs = await api.getJobs();
    expect(Array.isArray(jobs)).toBe(true);
    jobs.forEach(j => {
      expect(j).toHaveProperty('id');
      expect(j).toHaveProperty('title');
      expect(j).toHaveProperty('companyId');
      expect(j).toHaveProperty('status');
    });
  });

  it('getFeaturedJobs returns up to 4 jobs', async () => {
    const jobs = await api.getFeaturedJobs();
    expect(Array.isArray(jobs)).toBe(true);
    expect(jobs.length).toBeLessThanOrEqual(4);
  });

  it('getCompanyByCurrentWallet returns undefined for unknown wallet', async () => {
    const found = await api.getCompanyByCurrentWallet('0x0000000000000000000000000000000000000000');
    expect(found).toBeUndefined();
  });
});
