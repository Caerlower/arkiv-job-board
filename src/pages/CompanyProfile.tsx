import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, MapPin, ArrowLeft } from 'lucide-react';
import { getCompanyById, getCompanyJobs } from '@/lib/api';
import type { Company, JobListing } from '@/lib/types';
import JobCard from '@/components/JobCard';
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
      setCompany(c || null);
      if (c) {
        const j = await getCompanyJobs(c.id);
        setJobs(j.filter(jj => jj.status === 'ACTIVE'));
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) return (
    <div className="container mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );

  if (!company) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="font-display text-2xl font-bold text-foreground">Company not found</h2>
      <Button variant="outline" className="mt-4" asChild><Link to="/jobs"><ArrowLeft className="h-4 w-4 mr-1" /> Back to jobs</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="rounded-xl border bg-card p-8 mb-8">
          <div className="flex items-start gap-5">
            {company.logoUrl && <img src={company.logoUrl} alt={company.name} className="h-20 w-20 rounded-xl object-cover" />}
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{company.name}</h1>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                {company.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {company.location}</span>}
                {company.websiteUrl && (
                  <a href={company.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                    <Globe className="h-4 w-4" /> Website
                  </a>
                )}
              </div>
              {company.bio && <p className="text-sm text-muted-foreground mt-4 max-w-2xl leading-relaxed">{company.bio}</p>}
            </div>
          </div>
        </div>

        <h2 className="font-display text-xl font-bold text-foreground mb-4">
          Open Positions ({jobs.length})
        </h2>
        {jobs.length === 0 ? (
          <div className="text-center py-12 rounded-xl border bg-card">
            <p className="text-muted-foreground">No active job listings right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(j => <JobCard key={j.id} job={j} company={company} />)}
          </div>
        )}
      </motion.div>
    </div>
  );
}
