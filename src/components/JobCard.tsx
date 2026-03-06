import { Link } from 'react-router-dom';
import { MapPin, Clock, Building2, ExternalLink } from 'lucide-react';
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
    <Link to={`/jobs/${job.id}`} className="block group">
      <div className="card-hover rounded-lg border border-border bg-card p-5 hover:border-foreground/15">
        <div className="flex items-start gap-4">
          {company?.logoUrl && (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="h-12 w-12 rounded-lg object-cover flex-shrink-0 border border-border"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-foreground truncate group-hover:text-primary">{job.title}</h3>
              {showStatus && <StatusBadge status={job.status} />}
            </div>
            {company && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                <Building2 className="h-3.5 w-3.5" />
                <Link to={`/company/${company.id}`} onClick={e => e.stopPropagation()} className="hover:text-primary hover:underline">
                  {company.name}
                </Link>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                <MapPin className="h-3 w-3" />
                {locationLabels[job.locationType]}
              </span>
              <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                {employmentLabels[job.employmentType]}
              </span>
              {job.seniority && (
                <span className="text-xs font-medium bg-muted text-muted-foreground px-2.5 py-1 rounded-md">
                  {seniorityLabels[job.seniority]}
                </span>
              )}
              {job.salaryRange && (
                <span className="text-xs font-medium text-foreground bg-secondary px-2.5 py-1 rounded-md">
                  {job.salaryRange}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
              </span>
              {job.discipline && <span>· {job.discipline}</span>}
              {job.txHash && (
                <a
                  href={`https://explorer.kaolin.hoodi.arkiv.network/tx/${job.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  View on Arkiv <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
