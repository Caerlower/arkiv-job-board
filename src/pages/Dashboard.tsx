import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Building2, Wallet, ExternalLink, Pencil, CheckCircle, Flag } from 'lucide-react';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, getCompanyJobs, updateJob, getFlagsForJob } from '@/lib/api';
import type { Company, JobListing } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { useAccount } from 'wagmi';
import { toast } from 'sonner';
import StatusBadge from '@/components/StatusBadge';

export default function DashboardPage() {
  const { isConnected, walletAddress, connect } = useWallet();
  const { address, connector } = useAccount();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [flagCounts, setFlagCounts] = useState<Record<string, number>>({});
  const navigate = useNavigate();

  useEffect(() => {
    if (jobs.length === 0) {
      setFlagCounts({});
      return;
    }
    Promise.all(jobs.map(j => getFlagsForJob(j.id))).then(counts => {
      const map: Record<string, number> = {};
      jobs.forEach((j, i) => { map[j.id] = counts[i]; });
      setFlagCounts(map);
    });
  }, [jobs]);

  const refreshJobs = () => {
    if (!company) return;
    getCompanyJobs(company.id).then(setJobs);
  };

  const handleMarkFilled = async (j: JobListing) => {
    if (!connector || !address) return;
    setMarkingId(j.id);
    try {
      await updateJob(j, { status: 'FILLED' }, connector, address);
      toast.success('Marked as filled.');
      refreshJobs();
    } catch {
      toast.error('Failed to update.');
    } finally {
      setMarkingId(null);
    }
  };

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

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md mx-auto">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Wallet className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Connect Your Wallet</h1>
          <p className="text-muted-foreground mt-2">Connect to create a company and post jobs.</p>
          <Button className="mt-6" size="lg" onClick={connect}>
            <Wallet className="h-4 w-4 mr-2" /> Connect Wallet
          </Button>
        </motion.div>
      </div>
    );
  }

  if (loading) return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-4">
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );

  if (!company) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md mx-auto">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Create Your Company</h1>
          <p className="text-muted-foreground mt-2">Create a company to start posting jobs.</p>
          <Button className="mt-6" size="lg" onClick={() => navigate('/dashboard/company')}>
            Create Company
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="rounded-lg border border-border bg-card p-6 mb-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              {company.logoUrl && <img src={company.logoUrl} alt={company.name} className="h-14 w-14 rounded-lg object-cover border border-border" />}
              <div>
                <h1 className="text-xl font-bold text-foreground">{company.name}</h1>
                {company.txHash && (
                  <a
                    href={`https://explorer.kaolin.hoodi.arkiv.network/tx/${company.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center gap-1 mt-1"
                  >
                    View on Arkiv <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/company/edit">
                <Pencil className="h-4 w-4 mr-1" /> Edit company
              </Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <p className="section-heading">Your Jobs</p>
          <Button asChild>
            <Link to="/dashboard/jobs/new"><Plus className="h-4 w-4 mr-1" /> Post a Job</Link>
          </Button>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">No jobs yet.</p>
            <Button className="mt-3" asChild>
              <Link to="/dashboard/jobs/new"><Plus className="h-4 w-4 mr-1" /> Post your first job</Link>
            </Button>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="divide-y divide-border">
              {jobs.map(j => (
                <div key={j.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex-1 min-w-0 flex items-center gap-3 flex-wrap">
                    <Link to={`/jobs/${j.id}`} className="font-medium text-foreground hover:text-primary truncate">
                      {j.title}
                    </Link>
                    <StatusBadge status={j.status} />
                    {flagCounts[j.id] > 0 && (
                      <span className="text-xs text-amber-600 dark:text-amber-500 flex items-center gap-1">
                        <Flag className="h-3.5 w-3.5" /> Flagged {flagCounts[j.id]}×
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground w-full sm:w-auto sm:order-3 sm:w-auto">
                    {formatDistanceToNow(new Date(j.createdAt), { addSuffix: true })}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/dashboard/jobs/${j.id}/edit`}>
                        <Pencil className="h-4 w-4 mr-1" /> Edit
                      </Link>
                    </Button>
                    {j.status === 'ACTIVE' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleMarkFilled(j)}
                        disabled={!!markingId}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        {markingId === j.id ? 'Updating...' : 'Mark as filled'}
                      </Button>
                    )}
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
