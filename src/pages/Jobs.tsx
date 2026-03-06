import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { getJobs, getCompanyById } from '@/lib/api';
import type { JobListing, Company, JobFiltersType } from '@/lib/types';
import JobCard from '@/components/JobCard';
import JobFilters from '@/components/JobFilters';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase } from 'lucide-react';

export default function JobsPage() {
  const [jobs, setJobs] = useState<(JobListing & { company?: Company })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<JobFiltersType>({ sort: 'newest' });

  useEffect(() => {
    setLoading(true);
    getJobs(filters).then(async jbs => {
      const withCompanies = await Promise.all(
        jbs.map(async j => ({ ...j, company: await getCompanyById(j.companyId) }))
      );
      setJobs(withCompanies);
      setLoading(false);
    });
  }, [filters]);

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Browse Jobs</h1>
        <p className="text-muted-foreground mb-6">Find your next Web3 role. No wallet required.</p>
      </motion.div>

      {/* Search + Sort (rendered by JobFilters) */}
      <JobFilters
        filters={filters}
        onChange={setFilters}
      />

      <div className="flex gap-8">
        {/* Desktop sidebar is inside JobFilters, re-rendered here */}
        <div className="hidden md:block w-56 flex-shrink-0">
          {/* Sidebar placeholder — actual sidebar rendered inside JobFilters */}
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <Skeleton key={i} className="h-32 w-full rounded-lg" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16">
              <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="font-display text-lg font-semibold text-foreground">No jobs match your filters</h3>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((j, i) => (
                <motion.div
                  key={j.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <JobCard job={j} company={j.company} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
