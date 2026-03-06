import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Database, Shield, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import JobCard from '@/components/JobCard';
import { useEffect, useState } from 'react';
import { getFeaturedJobs, getCompanyById } from '@/lib/api';
import type { JobListing, Company } from '@/lib/types';

const features = [
  {
    icon: Database,
    title: 'Own Your Data',
    description: 'Job postings and company profiles stored on Arkiv — a decentralized data layer you control.',
  },
  {
    icon: Shield,
    title: 'For Companies',
    description: 'Post and manage job listings with full ownership. Your hiring data, your rules.',
  },
  {
    icon: Search,
    title: 'For Job Seekers',
    description: 'Browse and apply to Web3 jobs without connecting a wallet. Open access, zero friction.',
  },
];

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
      {/* Hero */}
      <section className="hero-gradient hero-pattern relative overflow-hidden">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground leading-tight">
              Own your
              <br />
              professional data.
            </h1>
            <p className="mt-4 text-lg md:text-xl text-primary-foreground/80 max-w-lg">
              A decentralized job board where postings and profiles live on-chain.
              Transparent, verifiable, and fully owned by you.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Button variant="hero" size="lg" asChild>
                <Link to="/jobs">
                  Browse Jobs <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
              <Button variant="heroOutline" size="lg" asChild>
                <Link to="/dashboard/jobs/new">Post a Job</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            How it works
          </h2>
          <p className="text-muted-foreground mt-3 max-w-md mx-auto">
            Built on Arkiv's decentralized data layer for transparency and ownership.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border bg-card p-6 text-center"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      {jobs.length > 0 && (
        <section className="container mx-auto px-4 pb-16 md:pb-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              Featured Jobs
            </h2>
            <Button variant="ghost" asChild>
              <Link to="/jobs">View all <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {jobs.map(j => (
              <JobCard key={j.id} job={j} company={j.company} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
