import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, createJob } from '@/lib/api';
import type { Company, LocationType, EmploymentType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function JobFormPage() {
  const { walletAddress } = useWallet();
  const { address, connector } = useAccount();
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [locationType, setLocationType] = useState<LocationType>('REMOTE');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [expiresInDays, setExpiresInDays] = useState<30 | 60 | 90>(30);
  const [salaryRange, setSalaryRange] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!walletAddress) { setLoading(false); return; }
    getCompanyByCurrentWallet(walletAddress).then(c => {
      setCompany(c);
      setLoading(false);
    });
  }, [walletAddress]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!applyUrl.trim()) e.applyUrl = 'Apply URL is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !company || !connector || !address) {
      if (!connector || !address) toast.error('Wallet not ready.');
      return;
    }
    setSaving(true);
    try {
      const expiresAt = new Date(Date.now() + expiresInDays * 86400000).toISOString();
      const job = await createJob({
        companyId: company.id,
        title: title.trim(),
        description: description.trim(),
        applyUrl: applyUrl.trim(),
        locationType,
        employmentType,
        expiresAt,
        ...(salaryRange.trim() && { salaryRange: salaryRange.trim() }),
        ...(discipline.trim() && { discipline: discipline.trim() }),
      }, connector, address);
      const explorerUrl = job.txHash
        ? `https://explorer.kaolin.hoodi.arkiv.network/tx/${job.txHash}`
        : null;
      toast.success('Job posted on Arkiv!', {
        description: explorerUrl ? 'View transaction on block explorer' : undefined,
        action: explorerUrl
          ? { label: 'View tx', onClick: () => window.open(explorerUrl, '_blank') }
          : undefined,
      });
      navigate('/dashboard');
    } catch {
      toast.error('Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8 max-w-6xl"><p className="text-muted-foreground">Loading...</p></div>;

  if (!company) return (
    <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
      <h2 className="text-2xl font-bold text-foreground">Create a company first</h2>
      <p className="text-muted-foreground mt-2">You need a company profile to post jobs.</p>
      <Button className="mt-4" asChild><a href="/dashboard/company">Create Company</a></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-xl">
      <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-6">Post a Job</h1>
        <p className="text-muted-foreground mb-6">Posting as <strong>{company.name}</strong></p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="title">Job Title *</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" className="mt-1.5" />
            {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
          </div>
          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the role and requirements..." rows={6} className="mt-1.5" />
            {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
          </div>
          <div>
            <Label htmlFor="applyUrl">Apply URL *</Label>
            <Input id="applyUrl" value={applyUrl} onChange={e => setApplyUrl(e.target.value)} placeholder="https://yourcompany.com/careers/apply" className="mt-1.5" />
            {errors.applyUrl && <p className="text-xs text-destructive mt-1">{errors.applyUrl}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="locationType">Location type</Label>
              <select
                id="locationType"
                value={locationType}
                onChange={e => setLocationType(e.target.value as LocationType)}
                className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ONSITE">On-site</option>
              </select>
            </div>
            <div>
              <Label htmlFor="employmentType">Employment type</Label>
              <select
                id="employmentType"
                value={employmentType}
                onChange={e => setEmploymentType(e.target.value as EmploymentType)}
                className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="FULL_TIME">Full-time</option>
                <option value="PART_TIME">Part-time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="expiresInDays">Listing expires in</Label>
              <select
                id="expiresInDays"
                value={expiresInDays}
                onChange={e => setExpiresInDays(Number(e.target.value) as 30 | 60 | 90)}
                className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value={30}>30 days</option>
                <option value={60}>60 days</option>
                <option value={90}>90 days</option>
              </select>
            </div>
            <div>
              <Label htmlFor="salaryRange">Salary range (optional)</Label>
              <Input
                id="salaryRange"
                value={salaryRange}
                onChange={e => setSalaryRange(e.target.value)}
                placeholder="e.g. $120k - $160k"
                className="mt-1.5"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="discipline">Discipline (optional)</Label>
            <Input
              id="discipline"
              value={discipline}
              onChange={e => setDiscipline(e.target.value)}
              placeholder="e.g. Engineering, Design"
              className="mt-1.5"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Posting...' : 'Post Job'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
