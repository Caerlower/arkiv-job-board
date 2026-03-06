import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Search, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import JobCard from '@/components/JobCard';
import { useEffect, useState } from 'react';
import { getFeaturedJobs, getCompanyById } from '@/lib/api';
import type { JobListing, Company } from '@/lib/types';

export default function HomePage() {
  const [jobs, setJobs] = useState<(JobListing & { company?: Company })[]>([]);

  useEffect(() => {
    getFeaturedJobs().then(async jbs => {
      const withCompanies = await Promise.all(
        jbs.map(async j => ({ ...j, company: await getCompanyById(j.companyId) }))
      );
      setJobs(withCompanies);
    });
  }, []);

  return (
    <div>
      {/* Hero - Wellfound style: clean headline + two CTAs */}
      <section className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl"
          >
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              Where startups and job seekers connect
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-lg">
              Find your next role or hire your next teammate. Jobs and companies on Arkiv — verifiable and owned by you.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Button size="lg" asChild>
                <Link to="/jobs">
                  Find a job <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/dashboard/jobs/new">Post a job</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section: How it works - Kaolin-style [SECTION] heading */}
      <section className="container mx-auto px-4 py-12 md:py-16 max-w-6xl">
        <p className="section-heading mb-6">How it works</p>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-foreground">Browse jobs</h3>
            <p className="text-sm text-muted-foreground mt-1">No wallet needed. Search and filter by role, location, and type.</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-foreground">Create your company</h3>
            <p className="text-sm text-muted-foreground mt-1">Connect your wallet, create a company once, then post as many jobs as you need.</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
              <ArrowRight className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-foreground">Apply on-chain</h3>
            <p className="text-sm text-muted-foreground mt-1">Every job links to the Arkiv explorer so anyone can verify the listing.</p>
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      {jobs.length > 0 && (
        <section className="border-t border-border bg-muted/30">
          <div className="container mx-auto px-4 py-12 md:py-16 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <p className="section-heading">Featured jobs</p>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/jobs">View all <ArrowRight className="h-4 w-4 ml-1" /></Link>
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {jobs.map(j => (
                <JobCard key={j.id} job={j} company={j.company} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
