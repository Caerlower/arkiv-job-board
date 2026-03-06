import type {
  Company, JobListing, JobFiltersType, JobStatus,
  CreateCompanyPayload, UpdateCompanyPayload,
  CreateJobPayload, UpdateJobPayload,
} from './types';

const delay = (ms = 300) => new Promise(r => setTimeout(r, ms));

// ── Mock Data ──────────────────────────────────────────────

const companies: Company[] = [
  {
    id: 'c1', name: 'Arkiv Labs',
    logoUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=AL&backgroundColor=0d9488',
    websiteUrl: 'https://arkiv.dev', location: 'San Francisco, CA',
    bio: 'Building the future of decentralized data infrastructure. Arkiv enables developers to store, query, and own their data on-chain with the simplicity of a traditional database.',
    createdAt: '2024-11-01T00:00:00Z',
  },
  {
    id: 'c2', name: 'ChainGuard Security',
    logoUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=CG&backgroundColor=3b82f6',
    websiteUrl: 'https://chainguard.io', location: 'Remote',
    bio: 'Industry-leading smart contract auditing and blockchain security consultancy. We protect over $2B in on-chain assets.',
    createdAt: '2024-10-15T00:00:00Z',
  },
  {
    id: 'c3', name: 'DecentraWork',
    logoUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=DW&backgroundColor=8b5cf6',
    websiteUrl: 'https://decentrawork.xyz', location: 'Berlin, Germany',
    bio: 'Decentralized talent marketplace connecting Web3 companies with top-tier developers, designers, and creators worldwide.',
    createdAt: '2024-12-01T00:00:00Z',
  },
  {
    id: 'c4', name: 'Neon Protocol',
    logoUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=NP&backgroundColor=f59e0b',
    websiteUrl: 'https://neonprotocol.io', location: 'Singapore',
    bio: 'Next-generation DeFi infrastructure enabling cross-chain liquidity and composable financial primitives.',
    createdAt: '2024-09-20T00:00:00Z',
  },
];

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

const jobs: JobListing[] = [
  {
    id: 'j1', companyId: 'c1', title: 'Senior Frontend Engineer',
    description: 'Join Arkiv Labs to build the next-generation data explorer and developer dashboard.\n\nYou will work on our React-based web application, designing intuitive interfaces for complex blockchain data queries. We value clean code, accessibility, and performance.\n\nRequirements:\n• 5+ years of frontend experience with React and TypeScript\n• Experience with data visualization libraries\n• Understanding of Web3 concepts and wallet integrations\n• Strong eye for design and UX\n\nNice to have:\n• Experience with GraphQL\n• Contributions to open-source projects\n• Familiarity with on-chain data indexing',
    applyUrl: 'https://arkiv.dev/careers/frontend', locationType: 'REMOTE',
    employmentType: 'FULL_TIME', seniority: 'SENIOR', discipline: 'Frontend',
    salaryRange: '$140k – $180k', status: 'ACTIVE',
    createdAt: daysAgo(3), expiresAt: daysFromNow(57),
  },
  {
    id: 'j2', companyId: 'c1', title: 'Smart Contract Developer',
    description: 'Design and implement smart contracts for our decentralized data layer.\n\nYou will architect and code Solidity contracts that power Arkiv\'s on-chain storage and query system. Security and gas efficiency are top priorities.\n\nRequirements:\n• 3+ years Solidity development\n• Deep understanding of EVM internals\n• Experience with Hardhat or Foundry\n• Track record of audited, production-deployed contracts',
    applyUrl: 'https://arkiv.dev/careers/solidity', locationType: 'HYBRID',
    employmentType: 'FULL_TIME', seniority: 'MID', discipline: 'Smart Contracts',
    salaryRange: '$130k – $170k', status: 'ACTIVE',
    createdAt: daysAgo(7), expiresAt: daysFromNow(53),
  },
  {
    id: 'j3', companyId: 'c1', title: 'Product Designer',
    description: 'Shape the user experience of Arkiv\'s developer tools and data platform.\n\nWe need a designer who can translate complex technical concepts into elegant, intuitive interfaces. You\'ll work closely with engineering and product teams.\n\nRequirements:\n• 3+ years product design experience\n• Strong portfolio showing complex tool design\n• Proficiency in Figma\n• Experience with design systems',
    applyUrl: 'https://arkiv.dev/careers/design', locationType: 'ONSITE',
    employmentType: 'FULL_TIME', seniority: 'MID', discipline: 'Design',
    salaryRange: '$120k – $150k', status: 'ACTIVE',
    createdAt: daysAgo(5), expiresAt: daysFromNow(55),
  },
  {
    id: 'j4', companyId: 'c2', title: 'Security Auditor',
    description: 'Conduct comprehensive security audits of smart contracts and DeFi protocols.\n\nYou will review codebases, identify vulnerabilities, write detailed audit reports, and work with clients to remediate issues.\n\nRequirements:\n• Expert-level Solidity knowledge\n• Experience with formal verification tools\n• Published vulnerability disclosures or audit reports\n• Strong technical writing skills',
    applyUrl: 'https://chainguard.io/careers/auditor', locationType: 'REMOTE',
    employmentType: 'CONTRACT', seniority: 'SENIOR', discipline: 'Security',
    salaryRange: '$200/hr', status: 'ACTIVE',
    createdAt: daysAgo(1), expiresAt: daysFromNow(29),
  },
  {
    id: 'j5', companyId: 'c2', title: 'Lead Blockchain Engineer',
    description: 'Lead our engineering team in building automated security analysis tools for smart contracts.\n\nRequirements:\n• 7+ years software engineering, 3+ in blockchain\n• Experience leading engineering teams\n• Deep knowledge of multiple blockchain architectures\n• Published research or tooling in the security space',
    applyUrl: 'https://chainguard.io/careers/lead', locationType: 'REMOTE',
    employmentType: 'FULL_TIME', seniority: 'LEAD', discipline: 'Backend',
    salaryRange: '$180k – $220k', status: 'ACTIVE',
    createdAt: daysAgo(10), expiresAt: daysFromNow(50),
  },
  {
    id: 'j6', companyId: 'c3', title: 'Junior Web3 Developer',
    description: 'Start your Web3 career with our 6-month internship program.\n\nYou\'ll learn blockchain development from experienced mentors while contributing to our decentralized hiring platform.\n\nRequirements:\n• Basic understanding of JavaScript/TypeScript\n• Curiosity about blockchain technology\n• Strong problem-solving skills\n• Currently enrolled in CS program or recent graduate',
    applyUrl: 'https://decentrawork.xyz/internship', locationType: 'REMOTE',
    employmentType: 'INTERNSHIP', seniority: 'JUNIOR', discipline: 'Full Stack',
    salaryRange: '$3k/month stipend', status: 'ACTIVE',
    createdAt: daysAgo(2), expiresAt: daysFromNow(28),
  },
  {
    id: 'j7', companyId: 'c3', title: 'Full Stack Engineer',
    description: 'Build and scale our decentralized talent marketplace.\n\nYou will work across the stack—from React frontends to Node.js APIs to on-chain integrations.\n\nRequirements:\n• 3+ years full stack development\n• React, Node.js, PostgreSQL\n• Experience with blockchain integrations\n• Familiarity with IPFS or decentralized storage',
    applyUrl: 'https://decentrawork.xyz/careers/fullstack', locationType: 'HYBRID',
    employmentType: 'FULL_TIME', seniority: 'MID', discipline: 'Full Stack',
    salaryRange: '€70k – €95k', status: 'ACTIVE',
    createdAt: daysAgo(14), expiresAt: daysFromNow(46),
  },
  {
    id: 'j8', companyId: 'c4', title: 'DevOps Engineer',
    description: 'Manage and scale infrastructure for our DeFi protocol.\n\nYou\'ll handle node operations, CI/CD pipelines, monitoring, and incident response for high-availability blockchain infrastructure.\n\nRequirements:\n• 4+ years DevOps/SRE experience\n• Kubernetes, Terraform, AWS\n• Experience running blockchain nodes\n• On-call experience',
    applyUrl: 'https://neonprotocol.io/careers/devops', locationType: 'ONSITE',
    employmentType: 'FULL_TIME', seniority: 'SENIOR', discipline: 'DevOps',
    salaryRange: 'SGD 120k – 160k', status: 'ACTIVE',
    createdAt: daysAgo(6), expiresAt: daysFromNow(54),
  },
  {
    id: 'j9', companyId: 'c4', title: 'Community Manager',
    description: 'Grow and nurture the Neon Protocol community across Discord, Twitter, and governance forums.\n\nRequirements:\n• 2+ years community management in crypto/Web3\n• Excellent written communication\n• Experience with governance frameworks\n• Passion for DeFi',
    applyUrl: 'https://neonprotocol.io/careers/community', locationType: 'REMOTE',
    employmentType: 'PART_TIME', seniority: 'MID', discipline: 'Community',
    salaryRange: '$50/hr', status: 'ACTIVE',
    createdAt: daysAgo(4), expiresAt: daysFromNow(56),
  },
  {
    id: 'j10', companyId: 'c4', title: 'Protocol Researcher',
    description: 'Research and design novel DeFi mechanisms for cross-chain liquidity.\n\nRequirements:\n• PhD or equivalent research experience\n• Published work in cryptography, economics, or distributed systems\n• Proficiency in mathematical modeling\n• Ability to translate theory into implementable specifications',
    applyUrl: 'https://neonprotocol.io/careers/research', locationType: 'REMOTE',
    employmentType: 'FULL_TIME', seniority: 'LEAD', discipline: 'Research',
    salaryRange: '$160k – $200k', status: 'ACTIVE',
    createdAt: daysAgo(20), expiresAt: daysFromNow(40),
  },
  {
    id: 'j11', companyId: 'c1', title: 'Technical Writer',
    description: 'Create world-class documentation for Arkiv\'s developer platform.\n\nRequirements:\n• 2+ years technical writing\n• Experience documenting APIs and SDKs\n• Familiarity with developer tools\n• Ability to explain complex concepts simply',
    applyUrl: 'https://arkiv.dev/careers/writer', locationType: 'REMOTE',
    employmentType: 'PART_TIME', seniority: 'JUNIOR', discipline: 'Documentation',
    salaryRange: '$45/hr', status: 'DRAFT',
    createdAt: daysAgo(1), expiresAt: daysFromNow(59),
  },
  {
    id: 'j12', companyId: 'c2', title: 'QA Engineer',
    description: 'Build and maintain testing frameworks for smart contract security tools.\n\nRequirements:\n• 3+ years QA/testing experience\n• Experience with automated testing frameworks\n• Understanding of smart contract testing\n• Strong attention to detail',
    applyUrl: 'https://chainguard.io/careers/qa', locationType: 'HYBRID',
    employmentType: 'CONTRACT', seniority: 'MID', discipline: 'QA',
    salaryRange: '$80/hr', status: 'FILLED',
    createdAt: daysAgo(30), expiresAt: daysFromNow(30),
  },
];

// ── Wallet → Company mapping (mock) ───────────────────────
let walletCompanyMap: Record<string, string> = {};

// ── API Functions ──────────────────────────────────────────

export async function getJobs(filters?: JobFiltersType): Promise<JobListing[]> {
  await delay();
  let result = [...jobs].filter(j => j.status !== 'DRAFT');

  if (filters) {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(j => {
        const company = companies.find(c => c.id === j.companyId);
        return j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          company?.name.toLowerCase().includes(q);
      });
    }
    if (filters.locationType?.length) {
      result = result.filter(j => filters.locationType!.includes(j.locationType));
    }
    if (filters.employmentType?.length) {
      result = result.filter(j => filters.employmentType!.includes(j.employmentType));
    }
    if (filters.seniority?.length) {
      result = result.filter(j => j.seniority && filters.seniority!.includes(j.seniority));
    }
    if (filters.status?.length) {
      result = result.filter(j => filters.status!.includes(j.status));
    }

    switch (filters.sort) {
      case 'oldest': result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()); break;
      case 'expiring': result.sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()); break;
      default: result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }
  return result;
}

export async function getJobById(id: string): Promise<JobListing | undefined> {
  await delay(200);
  return jobs.find(j => j.id === id);
}

export async function getCompanyById(id: string): Promise<Company | undefined> {
  await delay(200);
  return companies.find(c => c.id === id);
}

export async function getCompanyJobs(companyId: string): Promise<JobListing[]> {
  await delay(200);
  return jobs.filter(j => j.companyId === companyId);
}

export async function getCompanyByCurrentWallet(walletAddress: string): Promise<Company | undefined> {
  await delay(200);
  const companyId = walletCompanyMap[walletAddress];
  if (!companyId) return undefined;
  return companies.find(c => c.id === companyId);
}

export async function createCompany(payload: CreateCompanyPayload, walletAddress: string): Promise<Company> {
  await delay(400);
  const newCompany: Company = {
    ...payload,
    id: `c${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  companies.push(newCompany);
  walletCompanyMap[walletAddress] = newCompany.id;
  return newCompany;
}

export async function updateCompany(id: string, payload: Partial<CreateCompanyPayload>): Promise<Company> {
  await delay(400);
  const idx = companies.findIndex(c => c.id === id);
  if (idx === -1) throw new Error('Company not found');
  companies[idx] = { ...companies[idx], ...payload };
  return companies[idx];
}

export async function createJob(payload: CreateJobPayload & { status?: JobStatus }): Promise<JobListing> {
  await delay(400);
  const newJob: JobListing = {
    ...payload,
    id: `j${Date.now()}`,
    status: payload.status || 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
  jobs.push(newJob);
  return newJob;
}

export async function updateJob(id: string, payload: UpdateJobPayload): Promise<JobListing> {
  await delay(400);
  const idx = jobs.findIndex(j => j.id === id);
  if (idx === -1) throw new Error('Job not found');
  jobs[idx] = { ...jobs[idx], ...payload };
  return jobs[idx];
}

export async function updateJobStatus(id: string, status: JobStatus): Promise<JobListing> {
  return updateJob(id, { status });
}

export async function getFeaturedJobs(): Promise<JobListing[]> {
  await delay(200);
  return jobs.filter(j => j.status === 'ACTIVE').slice(0, 4);
}
