import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, MapPin, Clock, Calendar, Building2 } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { getJobById, getCompanyById, getCompanyJobs } from '@/lib/api';
import type { JobListing, Company } from '@/lib/types';
import { locationLabels, employmentLabels, seniorityLabels } from '@/components/JobCard';
import StatusBadge from '@/components/StatusBadge';
import JobCard from '@/components/JobCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobListing | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [relatedJobs, setRelatedJobs] = useState<(JobListing & { company?: Company })[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) return (
    <div className="container mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );

  if (!job) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="font-display text-2xl font-bold text-foreground">Job not found</h2>
      <p className="text-muted-foreground mt-2">This listing may have been removed.</p>
      <Button variant="outline" className="mt-4" asChild><Link to="/jobs"><ArrowLeft className="h-4 w-4 mr-1" /> Back to jobs</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-start gap-4">
              {company?.logoUrl && (
                <img src={company.logoUrl} alt={company.name} className="h-16 w-16 rounded-xl object-cover" />
              )}
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{job.title}</h1>
                {company && (
                  <Link to={`/companies/${company.id}`} className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 mt-1">
                    <Building2 className="h-4 w-4" /> {company.name}
                    {company.location && <span className="text-muted-foreground/60 ml-1">· {company.location}</span>}
                  </Link>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <StatusBadge status={job.status} />
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full">
                <MapPin className="h-3 w-3" /> {locationLabels[job.locationType]}
              </span>
              <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                {employmentLabels[job.employmentType]}
              </span>
              {job.seniority && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                  {seniorityLabels[job.seniority]}
                </span>
              )}
              {job.discipline && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                  {job.discipline}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">About this role</h2>
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-6 space-y-4">
            <Button className="w-full" size="lg" asChild>
              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                Apply on company site <ExternalLink className="h-4 w-4 ml-1" />
              </a>
            </Button>

            {job.salaryRange && (
              <div>
                <p className="text-xs text-muted-foreground">Salary Range</p>
                <p className="font-display font-semibold text-foreground">{job.salaryRange}</p>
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
          </div>

          {company && (
            <Link to={`/companies/${company.id}`} className="block rounded-xl border bg-card p-6 card-hover">
              <div className="flex items-center gap-3">
                {company.logoUrl && <img src={company.logoUrl} alt={company.name} className="h-10 w-10 rounded-lg" />}
                <div>
                  <p className="font-display font-semibold text-foreground text-sm">{company.name}</p>
                  {company.location && <p className="text-xs text-muted-foreground">{company.location}</p>}
                </div>
              </div>
              <p className="text-xs text-primary mt-3">View company profile →</p>
            </Link>
          )}
        </div>
      </motion.div>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-foreground mb-4">More from {company?.name}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedJobs.map(j => <JobCard key={j.id} job={j} company={j.company} />)}
          </div>
        </div>
      )}
    </div>
  );
}
