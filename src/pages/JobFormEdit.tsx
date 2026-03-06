import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useWallet } from '@/lib/wallet';
import { getJobById, getCompanyByCurrentWallet, updateJob } from '@/lib/api';
import type { Company, JobListing, JobStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'FILLED', label: 'Filled' },
  { value: 'DRAFT', label: 'Draft' },
];

export default function JobFormEditPage() {
  const { id } = useParams<{ id: string }>();
  const { walletAddress } = useWallet();
  const { address, connector } = useAccount();
  const navigate = useNavigate();
  const [job, setJob] = useState<JobListing | null>(null);
  const [company, setCompany] = useState<Company | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [status, setStatus] = useState<JobStatus>('ACTIVE');
  const [expiresAt, setExpiresAt] = useState('');

  useEffect(() => {
    if (!id || !walletAddress) {
      setLoading(false);
      return;
    }
    Promise.all([getJobById(id), getCompanyByCurrentWallet(walletAddress)]).then(([j, c]) => {
      setJob(j || null);
      setCompany(c);
      if (j) {
        setTitle(j.title);
        setDescription(j.description);
        setApplyUrl(j.applyUrl);
        setStatus(j.status);
        setExpiresAt(j.expiresAt ? j.expiresAt.slice(0, 10) : '');
      }
      setLoading(false);
    });
  }, [id, walletAddress]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!applyUrl.trim()) e.applyUrl = 'Apply URL is required';
    if (!expiresAt) e.expiresAt = 'Expiration date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !job || !company || job.companyId !== company.id || !connector || !address) {
      if (!connector || !address) toast.error('Wallet not ready.');
      if (job && company && job.companyId !== company.id) toast.error('You can only edit jobs for your company.');
      return;
    }
    setSaving(true);
    try {
      const expiresAtIso = new Date(expiresAt).toISOString();
      await updateJob(
        job,
        {
          title: title.trim(),
          description: description.trim(),
          applyUrl: applyUrl.trim(),
          status,
          expiresAt: expiresAtIso,
        },
        connector,
        address,
      );
      toast.success('Job updated.');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to update job.');
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );

  if (!job)
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
        <h2 className="text-2xl font-bold text-foreground">Job not found</h2>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </div>
    );

  if (!company || job.companyId !== company.id)
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
        <h2 className="text-2xl font-bold text-foreground">Not authorized</h2>
        <p className="text-muted-foreground mt-2">You can only edit jobs for your company.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-xl">
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-6">Edit Job</h1>
        <p className="text-muted-foreground mb-6">
          Editing as <strong>{company.name}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="mt-1.5"
            />
            {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
          </div>
          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the role and requirements..."
              rows={6}
              className="mt-1.5"
            />
            {errors.description && (
              <p className="text-xs text-destructive mt-1">{errors.description}</p>
            )}
          </div>
          <div>
            <Label htmlFor="applyUrl">Apply URL *</Label>
            <Input
              id="applyUrl"
              value={applyUrl}
              onChange={e => setApplyUrl(e.target.value)}
              placeholder="https://yourcompany.com/careers/apply"
              className="mt-1.5"
            />
            {errors.applyUrl && <p className="text-xs text-destructive mt-1">{errors.applyUrl}</p>}
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              value={status}
              onChange={e => setStatus(e.target.value as JobStatus)}
              className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="expiresAt">Expires on *</Label>
            <Input
              id="expiresAt"
              type="date"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              className="mt-1.5"
            />
            {errors.expiresAt && (
              <p className="text-xs text-destructive mt-1">{errors.expiresAt}</p>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
