import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, MapPin, Globe, ExternalLink } from 'lucide-react';
import { getCompanyById, getCompanyJobs } from '@/lib/api';
import type { Company, JobListing } from '@/lib/types';
import JobCard from '@/components/JobCard';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getCompanyById(id).then(async c => {
      if (!c) {
        setLoading(false);
        return;
      }
      setCompany(c);
      const list = await getCompanyJobs(id);
      setJobs(list);
      setLoading(false);
    });
  }, [id]);

  if (loading)
    return (
      <div className="container mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );

  if (!company)
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
        <h2 className="text-2xl font-bold text-foreground">Company not found</h2>
        <p className="text-muted-foreground mt-2">This profile may have been removed.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/jobs">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to jobs
          </Link>
        </Button>
      </div>
    );

  const activeJobs = jobs.filter(j => j.status === 'ACTIVE');

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="rounded-lg border border-border bg-card p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-6">
            {company.logoUrl && (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-20 w-20 rounded-lg object-cover border border-border flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Building2 className="h-7 w-7 text-muted-foreground" />
                {company.name}
              </h1>
              {company.location && (
                <p className="text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin className="h-4 w-4" /> {company.location}
                </p>
              )}
              {company.websiteUrl && (
                <a
                  href={company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1 mt-2"
                >
                  <Globe className="h-4 w-4" /> Website <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {company.bio && (
                <p className="text-sm text-muted-foreground mt-4 leading-relaxed whitespace-pre-line">
                  {company.bio}
                </p>
              )}
              {company.txHash && (
                <a
                  href={`https://explorer.kaolin.hoodi.arkiv.network/tx/${company.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline inline-flex items-center gap-1 mt-4"
                >
                  View on Arkiv <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        <h2 className="section-heading mb-4">
          Open roles {activeJobs.length > 0 && `(${activeJobs.length})`}
        </h2>
        {activeJobs.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">No open roles at the moment.</p>
            <Button variant="outline" className="mt-3" asChild>
              <Link to="/jobs">Browse all jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {activeJobs.map(j => (
              <JobCard key={j.id} job={j} company={company} showStatus={false} />
            ))}
          </div>
        )}

        {jobs.some(j => j.status !== 'ACTIVE') && (
          <>
            <h2 className="section-heading mt-12 mb-4">Other listings</h2>
            <div className="rounded-lg border border-border bg-card divide-y divide-border">
              {jobs
                .filter(j => j.status !== 'ACTIVE')
                .map(j => (
                  <div key={j.id} className="p-4 flex items-center justify-between gap-4">
                    <Link to={`/jobs/${j.id}`} className="font-medium text-foreground hover:text-primary">
                      {j.title}
                    </Link>
                    <StatusBadge status={j.status} />
                  </div>
                ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
