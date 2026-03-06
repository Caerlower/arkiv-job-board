import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, MapPin, Clock, Calendar, Building2, Flag } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useAccount } from 'wagmi';
import { getJobById, getCompanyById, getCompanyJobs, createFlag, hasUserFlaggedJob } from '@/lib/api';
import type { JobListing, Company } from '@/lib/types';
import { locationLabels, employmentLabels, seniorityLabels } from '@/components/JobCard';
import StatusBadge from '@/components/StatusBadge';
import JobCard from '@/components/JobCard';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useWallet } from '@/lib/wallet';
import { toast } from 'sonner';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { walletAddress, isConnected } = useWallet();
  const { address, connector } = useAccount();
  const [job, setJob] = useState<JobListing | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [relatedJobs, setRelatedJobs] = useState<(JobListing & { company?: Company })[]>([]);
  const [loading, setLoading] = useState(true);
  const [userHasFlagged, setUserHasFlagged] = useState(false);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [flagging, setFlagging] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getJobById(id).then(async j => {
      if (!j) { setLoading(false); return; }
      setJob(j);
      const c = await getCompanyById(j.companyId);
      setCompany(c || null);
      if (c) {
        const compJobs = await getCompanyJobs(c.id);
        setRelatedJobs(
          compJobs.filter(rj => rj.id !== j.id && rj.status === 'ACTIVE').slice(0, 3).map(rj => ({ ...rj, company: c }))
        );
      }
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!id || !walletAddress) return;
    hasUserFlaggedJob(walletAddress, id).then(setUserHasFlagged);
  }, [id, walletAddress]);

  const handleFlagSubmit = async () => {
    if (!id || !connector || !address) return;
    setFlagging(true);
    try {
      await createFlag(id, flagReason.trim() || undefined, connector, address);
      setUserHasFlagged(true);
      setFlagModalOpen(false);
      setFlagReason('');
      toast.success('Listing flagged. Thank you for helping keep the board safe.');
    } catch {
      toast.error('Failed to submit flag.');
    } finally {
      setFlagging(false);
    }
  };

  if (loading) return (
    <div className="container mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );

  if (!job) return (
    <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
      <h2 className="text-2xl font-bold text-foreground">Job not found</h2>
      <p className="text-muted-foreground mt-2">This listing may have been removed.</p>
      <Button variant="outline" className="mt-4" asChild><Link to="/jobs"><ArrowLeft className="h-4 w-4 mr-1" /> Back to jobs</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-start gap-4">
              {company?.logoUrl && (
                <img src={company.logoUrl} alt={company.name} className="h-16 w-16 rounded-lg object-cover border border-border" />
              )}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">{job.title}</h1>
                {company && (
                  <p className="text-muted-foreground flex items-center gap-1 mt-1">
                    <Building2 className="h-4 w-4" />
                    <Link to={`/company/${company.id}`} className="hover:text-primary hover:underline">
                      {company.name}
                    </Link>
                    {company.location && <span className="text-muted-foreground/80 ml-1">· {company.location}</span>}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <StatusBadge status={job.status} />
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                <MapPin className="h-3 w-3" /> {locationLabels[job.locationType]}
              </span>
              <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                {employmentLabels[job.employmentType]}
              </span>
              {job.seniority && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                  {seniorityLabels[job.seniority]}
                </span>
              )}
              {job.discipline && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                  {job.discipline}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="font-semibold text-lg text-foreground mb-4">About this role</h2>
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <Button className="w-full" size="lg" asChild>
              <a
                href={
                  job.applyUrl.startsWith('http://') || job.applyUrl.startsWith('https://')
                    ? job.applyUrl
                    : `https://${job.applyUrl}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Apply on company site <ExternalLink className="h-4 w-4 ml-1" />
              </a>
            </Button>

            {isConnected && (
              <div className="pt-2 border-t border-border">
                {userHasFlagged ? (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Flag className="h-4 w-4" /> You have flagged this listing
                  </p>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setFlagModalOpen(true)}
                    >
                      <Flag className="h-4 w-4 mr-1" /> Flag this listing
                    </Button>
                    <Dialog open={flagModalOpen} onOpenChange={setFlagModalOpen}>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Flag this listing</DialogTitle>
                          <DialogDescription>
                            Report suspicious or inappropriate content. Your wallet will be recorded on-chain.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                          <div>
                            <Label htmlFor="flag-reason">Reason (optional)</Label>
                            <Textarea
                              id="flag-reason"
                              value={flagReason}
                              onChange={e => setFlagReason(e.target.value)}
                              placeholder="e.g. Spam, misleading, expired..."
                              rows={3}
                              className="mt-1.5"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setFlagModalOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleFlagSubmit} disabled={flagging}>
                            {flagging ? 'Submitting...' : 'Submit flag'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </>
                )}
              </div>
            )}

            {job.salaryRange && (
              <div>
                <p className="text-xs text-muted-foreground">Salary Range</p>
                <p className="font-semibold text-foreground">{job.salaryRange}</p>
              </div>
            )}

            <div className="flex gap-4">
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Posted</p>
                <p className="text-sm font-medium text-foreground">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Expires</p>
                <p className="text-sm font-medium text-foreground">{format(new Date(job.expiresAt), 'MMM d, yyyy')}</p>
              </div>
            </div>

            {(job.txHash || company?.txHash) && (
              <div className="pt-4 border-t border-border space-y-3">
                <p className="section-heading">On-chain</p>
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {job.txHash && (
                    <div className="flex items-center flex-wrap gap-x-1 gap-y-0.5">
                      <span className="font-mono">{job.txHash.slice(0, 6)}...{job.txHash.slice(-4)}</span>
                      <span>·</span>
                      <span>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                      <span>·</span>
                      <a
                        href={`https://explorer.kaolin.hoodi.arkiv.network/tx/${job.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-0.5"
                      >
                        View on Explorer <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                  {company?.txHash && (
                    <div className="flex items-center flex-wrap gap-x-1 gap-y-0.5">
                      <span className="font-mono">{company.txHash.slice(0, 6)}...{company.txHash.slice(-4)}</span>
                      <span>·</span>
                      <span>{formatDistanceToNow(new Date(company.createdAt), { addSuffix: true })}</span>
                      <span>·</span>
                      <a
                        href={`https://explorer.kaolin.hoodi.arkiv.network/tx/${company.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-0.5"
                      >
                        View on Explorer <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {company && (
            <Link to={`/company/${company.id}`} className="block rounded-lg border border-border bg-card p-6 hover:border-foreground/15 transition-colors">
              <div className="flex items-center gap-3">
                {company.logoUrl && <img src={company.logoUrl} alt={company.name} className="h-10 w-10 rounded-lg border border-border" />}
                <div>
                  <p className="font-semibold text-foreground text-sm hover:text-primary">{company.name}</p>
                  {company.location && <p className="text-xs text-muted-foreground">{company.location}</p>}
                </div>
              </div>
            </Link>
          )}
        </div>
      </motion.div>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <div className="mt-12">
          <p className="section-heading mb-4">More from {company?.name}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedJobs.map(j => <JobCard key={j.id} job={j} company={j.company} />)}
          </div>
        </div>
      )}
    </div>
  );
}
