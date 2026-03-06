import { Link } from 'react-router-dom';
import { MapPin, Clock, Building2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { JobListing, Company } from '@/lib/types';
import StatusBadge from './StatusBadge';

const locationLabels: Record<string, string> = {
  REMOTE: 'Remote', HYBRID: 'Hybrid', ONSITE: 'On-site',
};
const employmentLabels: Record<string, string> = {
  FULL_TIME: 'Full-time', PART_TIME: 'Part-time', CONTRACT: 'Contract', INTERNSHIP: 'Internship',
};
const seniorityLabels: Record<string, string> = {
  JUNIOR: 'Junior', MID: 'Mid-level', SENIOR: 'Senior', LEAD: 'Lead',
};

export { locationLabels, employmentLabels, seniorityLabels };

type Props = {
  job: JobListing;
  company?: Company;
  showStatus?: boolean;
};

export default function JobCard({ job, company, showStatus }: Props) {
  return (
    <Link to={`/jobs/${job.id}`} className="block">
      <div className="card-hover rounded-lg border bg-card p-5 cursor-pointer">
        <div className="flex items-start gap-4">
          {company?.logoUrl && (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-semibold text-foreground truncate">{job.title}</h3>
              {showStatus && <StatusBadge status={job.status} />}
            </div>
            {company && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                <Building2 className="h-3.5 w-3.5" />
                {company.name}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full">
                <MapPin className="h-3 w-3" />
                {locationLabels[job.locationType]}
              </span>
              <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                {employmentLabels[job.employmentType]}
              </span>
              {job.seniority && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                  {seniorityLabels[job.seniority]}
                </span>
              )}
              {job.salaryRange && (
                <span className="text-xs font-medium text-accent-foreground bg-accent/15 px-2.5 py-1 rounded-full">
                  {job.salaryRange}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
              </span>
              {job.discipline && <span>· {job.discipline}</span>}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
