export type LocationType = 'REMOTE' | 'HYBRID' | 'ONSITE';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
export type Seniority = 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';
export type JobStatus = 'ACTIVE' | 'FILLED' | 'EXPIRED' | 'DRAFT';

export type Company = {
  id: string;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
  location?: string;
  bio?: string;
  createdAt: string;
  /** Transaction hash when created on Arkiv - use to verify on block explorer */
  txHash?: string;
};

export type JobListing = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  applyUrl: string;
  locationType: LocationType;
  employmentType: EmploymentType;
  seniority?: Seniority;
  discipline?: string;
  salaryRange?: string;
  status: JobStatus;
  createdAt: string;
  expiresAt: string;
  /** Transaction hash when created on Arkiv - use to verify on block explorer */
  txHash?: string;
};

export type JobFiltersType = {
  search?: string;
  locationType?: LocationType[];
  employmentType?: EmploymentType[];
  seniority?: Seniority[];
  discipline?: string;
  status?: JobStatus[];
  sort?: 'newest' | 'oldest' | 'expiring';
};

export type Flag = {
  id: string;
  jobId: string;
  reason?: string;
  createdAt: string;
  /** Wallet that created the flag */
  flagger?: string;
  txHash?: string;
};

export type CreateCompanyPayload = { name: string };
export type CreateJobPayload = Omit<JobListing, 'id' | 'createdAt' | 'status'> & { status?: JobStatus };
