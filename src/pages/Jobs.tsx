import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getJobs, getCompanyById, applySearch } from '@/lib/api';
import type { JobListing, Company, JobFiltersType } from '@/lib/types';
import JobCard from '@/components/JobCard';
import JobFilters, { FilterContent } from '@/components/JobFilters';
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
      const searchFiltered = !filters.search?.trim()
        ? withCompanies
        : withCompanies.filter(
            j =>
              applySearch([j], filters.search, j.company?.name).length > 0
          );
      setJobs(searchFiltered);
      setLoading(false);
    });
  }, [filters]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Browse Jobs</h1>
        <p className="text-muted-foreground mt-1">Find your next role. No wallet required to browse.</p>
      </motion.div>

      <div className="flex gap-8 mt-6">
        <aside className="hidden md:block w-52 flex-shrink-0">
          <div className="sticky top-24 rounded-lg border border-border bg-card p-4">
            <FilterContent filters={filters} onChange={setFilters} />
          </div>
        </aside>
        <div className="flex-1 min-w-0 space-y-4">
          <JobFilters filters={filters} onChange={setFilters} />
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-28 w-full rounded-lg" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground">No jobs match your filters</h3>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting search or filters.</p>
            </div>
          ) : (
            <div className="space-y-3 mt-4">
              {jobs.map((j, i) => (
                <motion.div
                  key={j.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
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
