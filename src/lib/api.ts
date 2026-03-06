/**
 * API layer — Arkiv only. No mocks.
 * Built following ArkEve patterns: app namespace, jsonToPayload, ExpirationTime, orderBy.
 */
import type {
  Company,
  JobListing,
  JobFiltersType,
  JobStatus,
  CreateCompanyPayload,
  CreateJobPayload,
  Flag,
} from './types';
import type { Connector } from 'wagmi';
import { publicClient, getArkivWalletClient } from './arkivClient';
import { eq } from '@arkiv-network/sdk/query';
import { jsonToPayload, ExpirationTime } from '@arkiv-network/sdk/utils';
import type { Entity, Attribute } from '@arkiv-network/sdk';
import type { Hex } from 'viem';

const APP_PREFIX = 'arkiv-jobs';
const COMPANY_TYPE = 'company';
const JOB_TYPE = 'job';
const FLAG_TYPE = 'flag';

export const EXPIRY = {
  COMPANY: ExpirationTime.fromDays(365),
  JOB_BUFFER_DAYS: 30,
  FLAG: ExpirationTime.fromDays(365),
};

function daysUntil(dateStr: string, bufferDays: number): number {
  const target = new Date(dateStr);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime() + bufferDays * 86400000;
  return Math.max(1, Math.ceil(diffMs / 86400000));
}

/** Ensure entity key is 0x-prefixed for getEntity. */
function toHexKey(id: string): Hex {
  const s = id.startsWith('0x') ? id : `0x${id}`;
  return s as Hex;
}

function getAttributeValue(entity: Entity, key: string): string {
  const attr = entity.attributes?.find((a: Attribute) => a.key === key);
  return attr ? String(attr.value) : '';
}

function parsePayload<T extends Record<string, unknown>>(entity: Entity): T {
  try {
    return (entity.toJson?.() ?? entity['toJson']?.()) as T;
  } catch {
    if (!entity.payload) return {} as T;
    const text = new TextDecoder().decode(entity.payload);
    return JSON.parse(text) as T;
  }
}

/** Map Arkiv Entity to Company. */
function entityToCompany(entity: Entity): Company {
  const data = parsePayload<{
    name?: string;
    logoUrl?: string;
    websiteUrl?: string;
    location?: string;
    bio?: string;
    createdAt?: string;
    txHash?: string;
  }>(entity);
  return {
    id: entity.key as string,
    name: (data.name ?? getAttributeValue(entity, 'name') ?? '') as string,
    logoUrl: data.logoUrl,
    websiteUrl: data.websiteUrl,
    location: data.location,
    bio: data.bio,
    createdAt: (data.createdAt ?? new Date().toISOString()) as string,
    txHash: data.txHash,
  };
}

/** Map Arkiv Entity to JobListing. */
function entityToJob(entity: Entity): JobListing {
  const data = parsePayload<{
    companyId?: string;
    title?: string;
    description?: string;
    applyUrl?: string;
    locationType?: string;
    employmentType?: string;
    seniority?: string;
    discipline?: string;
    salaryRange?: string;
    status?: string;
    createdAt?: string;
    expiresAt?: string;
    txHash?: string;
  }>(entity);
  return {
    id: entity.key as string,
    companyId: (data.companyId ?? getAttributeValue(entity, 'companyId') ?? '') as string,
    title: (data.title ?? getAttributeValue(entity, 'title') ?? '') as string,
    description: (data.description ?? '') as string,
    applyUrl: (data.applyUrl ?? '') as string,
    locationType: (data.locationType ?? getAttributeValue(entity, 'locationType') ?? 'REMOTE') as JobListing['locationType'],
    employmentType: (data.employmentType ?? getAttributeValue(entity, 'employmentType') ?? 'FULL_TIME') as JobListing['employmentType'],
    seniority: ((data.seniority ?? getAttributeValue(entity, 'seniority')) || undefined) as JobListing['seniority'],
    discipline: ((data.discipline ?? getAttributeValue(entity, 'discipline')) || undefined) as string | undefined,
    salaryRange: ((data.salaryRange ?? getAttributeValue(entity, 'salaryRange')) || undefined) as string | undefined,
    status: (data.status ?? getAttributeValue(entity, 'status') ?? 'ACTIVE') as JobStatus,
    createdAt: (data.createdAt ?? new Date().toISOString()) as string,
    expiresAt: (data.expiresAt ?? new Date().toISOString()) as string,
    txHash: data.txHash,
  };
}

/** Apply filters and sort to a job list. Search is NOT applied here — apply in UI with company names. */
function applyJobFilters(list: JobListing[], filters?: JobFiltersType): JobListing[] {
  let out = list.filter(j => j.status !== 'DRAFT');
  if (!filters) return out;
  if (filters.locationType?.length) {
    out = out.filter(j => filters.locationType!.includes(j.locationType));
  }
  if (filters.employmentType?.length) {
    out = out.filter(j => filters.employmentType!.includes(j.employmentType));
  }
  if (filters.seniority?.length) {
    out = out.filter(j => j.seniority && filters.seniority!.includes(j.seniority));
  }
  if (filters.discipline) {
    const d = filters.discipline.toLowerCase();
    out = out.filter(j => j.discipline?.toLowerCase() === d);
  }
  if (filters.status?.length) {
    out = out.filter(j => filters.status!.includes(j.status));
  } else {
    out = out.filter(j => j.status === 'ACTIVE');
  }
  switch (filters.sort) {
    case 'oldest':
      out.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      break;
    case 'expiring':
      out.sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());
      break;
    default:
      out.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return out;
}

/** Apply search (keyword across title, description). Use with company names in UI. */
export function applySearch(
  list: JobListing[],
  search: string | undefined,
  companyName?: string,
): JobListing[] {
  if (!search?.trim()) return list;
  const q = search.toLowerCase().trim();
  return list.filter(
    j =>
      j.title.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q) ||
      (companyName && companyName.toLowerCase().includes(q)),
  );
}

/** getJobs — Arkiv only. Returns [] on error. */
export async function getJobs(filters?: JobFiltersType): Promise<JobListing[]> {
  try {
    const result = await publicClient
      .buildQuery()
      .where([eq('app', APP_PREFIX), eq('type', JOB_TYPE)])
      .orderBy('createdAt', 'string', 'desc')
      .withPayload(true)
      .withAttributes(true)
      .fetch();
    const list = (result.entities ?? []).map((e: Entity) => entityToJob(e));
    return applyJobFilters(list, filters);
  } catch {
    return [];
  }
}

/** getJobById — Arkiv only. Returns undefined on error. */
export async function getJobById(id: string): Promise<JobListing | undefined> {
  try {
    const entity = await publicClient.getEntity(toHexKey(id));
    if (getAttributeValue(entity, 'type') !== JOB_TYPE) return undefined;
    return entityToJob(entity);
  } catch {
    return undefined;
  }
}

/** getCompanyById — Arkiv only. Returns undefined on error. */
export async function getCompanyById(id: string): Promise<Company | undefined> {
  try {
    const entity = await publicClient.getEntity(toHexKey(id));
    if (getAttributeValue(entity, 'type') !== COMPANY_TYPE) return undefined;
    return entityToCompany(entity);
  } catch {
    return undefined;
  }
}

/** getCompanyJobs — Arkiv only. Returns [] when empty or on error. */
export async function getCompanyJobs(companyId: string): Promise<JobListing[]> {
  try {
    const result = await publicClient
      .buildQuery()
      .where([eq('app', APP_PREFIX), eq('type', JOB_TYPE), eq('companyId', companyId)])
      .orderBy('createdAt', 'string', 'desc')
      .withPayload(true)
      .withAttributes(true)
      .fetch();
    return (result.entities ?? []).map((e: Entity) => entityToJob(e));
  } catch {
    return [];
  }
}

/** getCompanyByCurrentWallet — Arkiv only. Returns undefined when empty or on error. */
export async function getCompanyByCurrentWallet(walletAddress: string): Promise<Company | undefined> {
  try {
    const result = await publicClient
      .buildQuery()
      .where([
        eq('app', APP_PREFIX),
        eq('type', COMPANY_TYPE),
        eq('owner', walletAddress.toLowerCase()),
      ])
      .withPayload(true)
      .withAttributes(true)
      .fetch();
    const entities = result.entities ?? [];
    if (entities.length === 0) return undefined;
    return entityToCompany(entities[0] as Entity);
  } catch {
    return undefined;
  }
}

/** createCompany — Arkiv only. Throws on error. */
export async function createCompany(
  payload: CreateCompanyPayload,
  connector: Connector,
  walletAddress: `0x${string}`,
): Promise<Company> {
  const client = await getArkivWalletClient(connector, walletAddress);
  const createdAt = new Date().toISOString();

  const attrs = [
    { key: 'app', value: APP_PREFIX },
    { key: 'type', value: COMPANY_TYPE },
    { key: 'name', value: payload.name },
    { key: 'owner', value: walletAddress.toLowerCase() },
  ];

  const { entityKey, txHash } = await client.createEntity({
    payload: jsonToPayload({ name: payload.name, createdAt }),
    contentType: 'application/json',
    attributes: attrs,
    expiresIn: EXPIRY.COMPANY,
  });

  await client.updateEntity({
    entityKey: entityKey as Hex,
    payload: jsonToPayload({ name: payload.name, createdAt, txHash: txHash as string }),
    contentType: 'application/json',
    attributes: attrs,
    expiresIn: EXPIRY.COMPANY,
  });

  return {
    id: entityKey as string,
    name: payload.name,
    createdAt,
    txHash: txHash as string,
  };
}

/** createJob — Arkiv only. Throws on error. */
export async function createJob(
  payload: CreateJobPayload & { status?: JobStatus },
  connector: Connector,
  walletAddress: `0x${string}`,
): Promise<JobListing> {
  const client = await getArkivWalletClient(connector, walletAddress);
  const status: JobStatus = payload.status ?? 'ACTIVE';
  const createdAt = new Date().toISOString();
  const expiryDays = daysUntil(payload.expiresAt, EXPIRY.JOB_BUFFER_DAYS);

  const attributes: Attribute[] = [
    { key: 'app', value: APP_PREFIX },
    { key: 'type', value: JOB_TYPE },
    { key: 'companyId', value: payload.companyId },
    { key: 'title', value: payload.title },
    { key: 'status', value: status },
    { key: 'locationType', value: payload.locationType },
    { key: 'employmentType', value: payload.employmentType },
    { key: 'createdAt', value: createdAt },
  ];
  if (payload.seniority) attributes.push({ key: 'seniority', value: payload.seniority });
  if (payload.discipline) attributes.push({ key: 'discipline', value: payload.discipline });

  const payloadData = {
    companyId: payload.companyId,
    title: payload.title,
    description: payload.description,
    applyUrl: payload.applyUrl,
    locationType: payload.locationType,
    employmentType: payload.employmentType,
    seniority: payload.seniority,
    discipline: payload.discipline,
    salaryRange: payload.salaryRange,
    status,
    createdAt,
    expiresAt: payload.expiresAt,
  };

  const { entityKey, txHash } = await client.createEntity({
    payload: jsonToPayload(payloadData),
    contentType: 'application/json',
    attributes,
    expiresIn: ExpirationTime.fromDays(expiryDays),
  });

  await client.updateEntity({
    entityKey: entityKey as Hex,
    payload: jsonToPayload({ ...payloadData, txHash: txHash as string }),
    contentType: 'application/json',
    attributes,
    expiresIn: ExpirationTime.fromDays(expiryDays),
  });

  return {
    id: entityKey as string,
    txHash: txHash as string,
    companyId: payload.companyId,
    title: payload.title,
    description: payload.description,
    applyUrl: payload.applyUrl,
    locationType: payload.locationType,
    employmentType: payload.employmentType,
    seniority: payload.seniority,
    discipline: payload.discipline,
    salaryRange: payload.salaryRange,
    status,
    createdAt,
    expiresAt: payload.expiresAt,
  };
}

/** updateCompany — Arkiv only. Caller must own the company (same wallet). Throws on error. */
export async function updateCompany(
  companyId: string,
  updates: Partial<Pick<Company, 'name' | 'logoUrl' | 'websiteUrl' | 'location' | 'bio'>>,
  connector: Connector,
  walletAddress: `0x${string}`,
): Promise<Company> {
  const existing = await getCompanyById(companyId);
  if (!existing) throw new Error('Company not found');
  const client = await getArkivWalletClient(connector, walletAddress);
  const merged = { ...existing, ...updates };
  const attrs = [
    { key: 'app', value: APP_PREFIX },
    { key: 'type', value: COMPANY_TYPE },
    { key: 'name', value: merged.name },
    { key: 'owner', value: walletAddress.toLowerCase() },
  ];
  await client.updateEntity({
    entityKey: toHexKey(companyId),
    payload: jsonToPayload({
      name: merged.name,
      logoUrl: merged.logoUrl,
      websiteUrl: merged.websiteUrl,
      location: merged.location,
      bio: merged.bio,
      createdAt: merged.createdAt,
      txHash: merged.txHash,
    }),
    contentType: 'application/json',
    attributes: attrs,
    expiresIn: EXPIRY.COMPANY,
  });
  return merged;
}

/** updateJob — Arkiv only. Caller must own the company that owns the job. Throws on error. */
export async function updateJob(
  job: JobListing,
  updates: Partial<Pick<JobListing, 'title' | 'description' | 'applyUrl' | 'locationType' | 'employmentType' | 'seniority' | 'discipline' | 'salaryRange' | 'status' | 'expiresAt'>>,
  connector: Connector,
  walletAddress: `0x${string}`,
): Promise<JobListing> {
  const client = await getArkivWalletClient(connector, walletAddress);
  const merged = { ...job, ...updates };
  const expiryDays = daysUntil(merged.expiresAt, EXPIRY.JOB_BUFFER_DAYS);
  const attributes: Attribute[] = [
    { key: 'app', value: APP_PREFIX },
    { key: 'type', value: JOB_TYPE },
    { key: 'companyId', value: merged.companyId },
    { key: 'title', value: merged.title },
    { key: 'status', value: merged.status },
    { key: 'locationType', value: merged.locationType },
    { key: 'employmentType', value: merged.employmentType },
    { key: 'createdAt', value: merged.createdAt },
  ];
  if (merged.seniority) attributes.push({ key: 'seniority', value: merged.seniority });
  if (merged.discipline) attributes.push({ key: 'discipline', value: merged.discipline });

  const payloadData = {
    companyId: merged.companyId,
    title: merged.title,
    description: merged.description,
    applyUrl: merged.applyUrl,
    locationType: merged.locationType,
    employmentType: merged.employmentType,
    seniority: merged.seniority,
    discipline: merged.discipline,
    salaryRange: merged.salaryRange,
    status: merged.status,
    createdAt: merged.createdAt,
    expiresAt: merged.expiresAt,
    txHash: merged.txHash,
  };

  await client.updateEntity({
    entityKey: toHexKey(job.id),
    payload: jsonToPayload(payloadData),
    contentType: 'application/json',
    attributes,
    expiresIn: ExpirationTime.fromDays(expiryDays),
  });

  return merged;
}

/** getFeaturedJobs — Arkiv only. */
export async function getFeaturedJobs(): Promise<JobListing[]> {
  const list = await getJobs();
  const valid = list.filter(
    j => j.status === 'ACTIVE' && j.title && j.companyId && j.locationType && j.employmentType,
  );
  valid.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return valid.slice(0, 4);
}

/** createFlag — Arkiv only. Wallet required. Throws on error. */
export async function createFlag(
  jobId: string,
  reason: string | undefined,
  connector: Connector,
  walletAddress: `0x${string}`,
): Promise<Flag> {
  const client = await getArkivWalletClient(connector, walletAddress);
  const createdAt = new Date().toISOString();
  const attrs: Attribute[] = [
    { key: 'app', value: APP_PREFIX },
    { key: 'type', value: FLAG_TYPE },
    { key: 'jobId', value: jobId },
    { key: 'flagger', value: walletAddress.toLowerCase() },
    { key: 'createdAt', value: createdAt },
  ];
  const payloadData = { jobId, reason, createdAt };
  const { entityKey, txHash } = await client.createEntity({
    payload: jsonToPayload(payloadData),
    contentType: 'application/json',
    attributes: attrs,
    expiresIn: EXPIRY.FLAG,
  });
  await client.updateEntity({
    entityKey: entityKey as Hex,
    payload: jsonToPayload({ ...payloadData, txHash: txHash as string }),
    contentType: 'application/json',
    attributes: attrs,
    expiresIn: EXPIRY.FLAG,
  });
  return {
    id: entityKey as string,
    jobId,
    reason,
    createdAt,
    flagger: walletAddress,
    txHash: txHash as string,
  };
}

/** getFlagsForJob — Arkiv only. Returns count of flags for a job. */
export async function getFlagsForJob(jobId: string): Promise<number> {
  try {
    const result = await publicClient
      .buildQuery()
      .where([eq('app', APP_PREFIX), eq('type', FLAG_TYPE), eq('jobId', jobId)])
      .withPayload(false)
      .withAttributes(true)
      .fetch();
    return (result.entities ?? []).length;
  } catch {
    return 0;
  }
}

/** hasUserFlaggedJob — Arkiv only. Returns true if the wallet has already flagged this job. */
export async function hasUserFlaggedJob(
  walletAddress: string,
  jobId: string,
): Promise<boolean> {
  try {
    const result = await publicClient
      .buildQuery()
      .where([
        eq('app', APP_PREFIX),
        eq('type', FLAG_TYPE),
        eq('jobId', jobId),
        eq('flagger', walletAddress.toLowerCase()),
      ])
      .withPayload(false)
      .withAttributes(true)
      .fetch();
    return (result.entities ?? []).length > 0;
  } catch {
    return false;
  }
}
