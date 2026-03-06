import type { JobStatus } from '@/lib/types';

const config: Record<JobStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-status-active/15 text-status-active' },
  DRAFT: { label: 'Draft', className: 'bg-status-draft/15 text-status-draft' },
  FILLED: { label: 'Filled', className: 'bg-status-filled/15 text-status-filled' },
  EXPIRED: { label: 'Expired', className: 'bg-status-expired/15 text-status-expired' },
};

export default function StatusBadge({ status }: { status: JobStatus }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${c.className}`}>
      {c.label}
    </span>
  );
}
