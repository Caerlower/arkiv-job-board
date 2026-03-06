import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit, Building2, Wallet } from 'lucide-react';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, getCompanyJobs } from '@/lib/api';
import type { Company, JobListing, JobStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow, format } from 'date-fns';

const statusFilters: { value: 'ALL' | JobStatus; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'FILLED', label: 'Filled' },
  { value: 'EXPIRED', label: 'Expired' },
];

export default function DashboardPage() {
  const { isConnected, walletAddress, connect } = useWallet();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | JobStatus>('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isConnected || !walletAddress) { setLoading(false); return; }
    setLoading(true);
    getCompanyByCurrentWallet(walletAddress).then(async c => {
      setCompany(c || null);
      if (c) {
        const j = await getCompanyJobs(c.id);
        setJobs(j);
      }
      setLoading(false);
    });
  }, [isConnected, walletAddress]);

  const filteredJobs = statusFilter === 'ALL' ? jobs : jobs.filter(j => j.status === statusFilter);

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md mx-auto">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Wallet className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">Connect Your Wallet</h1>
          <p className="text-muted-foreground mt-2">Connect your wallet to create a company profile and manage job listings.</p>
          <Button className="mt-6" size="lg" onClick={connect}>
            <Wallet className="h-4 w-4 mr-2" /> Connect Wallet
          </Button>
        </motion.div>
      </div>
    );
  }

  if (loading) return (
    <div className="container mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );

  if (!company) {
    return (
      <div className="container mx-auto px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md mx-auto">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">Create Your Company Profile</h1>
          <p className="text-muted-foreground mt-2">Set up your company profile to start posting jobs on the decentralized job board.</p>
          <Button className="mt-6" size="lg" asChild>
            <Link to="/dashboard/company">Create Company Profile</Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Company card */}
        <div className="rounded-xl border bg-card p-6 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {company.logoUrl && <img src={company.logoUrl} alt={company.name} className="h-14 w-14 rounded-xl object-cover" />}
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">{company.name}</h1>
              <p className="text-sm text-muted-foreground">{company.location || 'No location set'}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/company"><Edit className="h-4 w-4 mr-1" /> Edit</Link>
          </Button>
        </div>

        {/* Jobs header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="font-display text-xl font-bold text-foreground">My Job Listings</h2>
          <Button asChild>
            <Link to="/dashboard/jobs/new"><Plus className="h-4 w-4 mr-1" /> Post a New Job</Link>
          </Button>
        </div>

        {/* Status filter */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {statusFilters.map(sf => (
            <button
              key={sf.value}
              onClick={() => setStatusFilter(sf.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === sf.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>

        {/* Jobs list */}
        {filteredJobs.length === 0 ? (
          <div className="text-center py-12 rounded-xl border bg-card">
            <p className="text-muted-foreground">No job listings found.</p>
            <Button variant="outline" className="mt-3" asChild>
              <Link to="/dashboard/jobs/new"><Plus className="h-4 w-4 mr-1" /> Create your first listing</Link>
            </Button>
          </div>
        ) : (
          <div className="rounded-xl border bg-card overflow-hidden">
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Title</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Created</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Expires</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map(j => (
                    <tr key={j.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <Link to={`/jobs/${j.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                          {j.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">{j.discipline}</p>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={j.status} /></td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{formatDistanceToNow(new Date(j.createdAt), { addSuffix: true })}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{format(new Date(j.expiresAt), 'MMM d, yyyy')}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/dashboard/jobs/${j.id}/edit`}><Edit className="h-3.5 w-3.5" /></Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y">
              {filteredJobs.map(j => (
                <div key={j.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link to={`/jobs/${j.id}`} className="font-medium text-foreground hover:text-primary">{j.title}</Link>
                      <p className="text-xs text-muted-foreground mt-0.5">{j.discipline} · {formatDistanceToNow(new Date(j.createdAt), { addSuffix: true })}</p>
                    </div>
                    <StatusBadge status={j.status} />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/jobs/${j.id}/edit`}><Edit className="h-3.5 w-3.5 mr-1" /> Edit</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
