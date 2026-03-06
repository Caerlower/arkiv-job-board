import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useWallet } from '@/lib/wallet';
import { getJobById, getCompanyByCurrentWallet, createJob, updateJob } from '@/lib/api';
import type { LocationType, EmploymentType, Seniority, JobStatus, Company } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import JobCard from '@/components/JobCard';
import { toast } from 'sonner';

const expirationOptions = [
  { value: '30', label: '30 days' },
  { value: '60', label: '60 days' },
  { value: '90', label: '90 days' },
];

export default function JobFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const { walletAddress } = useWallet();
  const navigate = useNavigate();

  const [company, setCompany] = useState<Company | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [locationType, setLocationType] = useState<LocationType>('REMOTE');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [seniority, setSeniority] = useState<Seniority | ''>('');
  const [discipline, setDiscipline] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [expiration, setExpiration] = useState('30');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      if (!walletAddress) { setLoading(false); return; }
      const c = await getCompanyByCurrentWallet(walletAddress);
      setCompany(c);
      if (isEditing && id) {
        const j = await getJobById(id);
        if (j) {
          setTitle(j.title);
          setDescription(j.description);
          setApplyUrl(j.applyUrl);
          setLocationType(j.locationType);
          setEmploymentType(j.employmentType);
          setSeniority(j.seniority || '');
          setDiscipline(j.discipline || '');
          setSalaryRange(j.salaryRange || '');
        }
      }
      setLoading(false);
    };
    load();
  }, [walletAddress, id, isEditing]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!applyUrl.trim()) e.applyUrl = 'Apply URL is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (status: JobStatus) => {
    if (!validate() || !company) return;
    setSaving(true);
    try {
      const expiresAt = new Date(Date.now() + parseInt(expiration) * 86400000).toISOString();
      const payload = {
        companyId: company.id,
        title: title.trim(),
        description: description.trim(),
        applyUrl: applyUrl.trim(),
        locationType,
        employmentType,
        seniority: seniority || undefined,
        discipline: discipline.trim() || undefined,
        salaryRange: salaryRange.trim() || undefined,
        expiresAt,
        status,
      };
      if (isEditing && id) {
        await updateJob(id, payload);
        toast.success('Job listing updated!');
      } else {
        await createJob(payload);
        toast.success(status === 'DRAFT' ? 'Job saved as draft!' : 'Job published!');
      }
      navigate('/dashboard');
    } catch {
      toast.error('Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // Preview data
  const previewJob = {
    id: 'preview', companyId: company?.id || '',
    title: title || 'Job Title', description,
    applyUrl, locationType, employmentType,
    seniority: seniority || undefined, discipline: discipline || undefined,
    salaryRange: salaryRange || undefined,
    status: 'ACTIVE' as JobStatus,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + parseInt(expiration) * 86400000).toISOString(),
  };

  if (loading) return <div className="container mx-auto px-4 py-8"><p className="text-muted-foreground">Loading...</p></div>;

  if (!company) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="font-display text-2xl font-bold text-foreground">No company profile</h2>
      <p className="text-muted-foreground mt-2">Create a company profile first.</p>
      <Button className="mt-4" asChild><a href="/dashboard/company">Create Company Profile</a></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground mb-6">
          {isEditing ? 'Edit Job Listing' : 'Post a New Job'}
        </h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="space-y-5">
            <div>
              <Label htmlFor="title">Job Title *</Label>
              <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" className="mt-1.5" />
              {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
            </div>
            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the role, requirements, and what makes it great..." rows={8} className="mt-1.5" />
              {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
            </div>
            <div>
              <Label htmlFor="applyUrl">Apply URL *</Label>
              <Input id="applyUrl" value={applyUrl} onChange={e => setApplyUrl(e.target.value)} placeholder="https://yourcompany.com/careers/apply" className="mt-1.5" />
              {errors.applyUrl && <p className="text-xs text-destructive mt-1">{errors.applyUrl}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Location Type</Label>
                <Select value={locationType} onValueChange={v => setLocationType(v as LocationType)}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="REMOTE">Remote</SelectItem>
                    <SelectItem value="HYBRID">Hybrid</SelectItem>
                    <SelectItem value="ONSITE">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Employment Type</Label>
                <Select value={employmentType} onValueChange={v => setEmploymentType(v as EmploymentType)}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FULL_TIME">Full-time</SelectItem>
                    <SelectItem value="PART_TIME">Part-time</SelectItem>
                    <SelectItem value="CONTRACT">Contract</SelectItem>
                    <SelectItem value="INTERNSHIP">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Seniority</Label>
                <Select value={seniority} onValueChange={v => setSeniority(v as Seniority)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="JUNIOR">Junior</SelectItem>
                    <SelectItem value="MID">Mid-level</SelectItem>
                    <SelectItem value="SENIOR">Senior</SelectItem>
                    <SelectItem value="LEAD">Lead</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Expiration</Label>
                <Select value={expiration} onValueChange={setExpiration}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {expirationOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="discipline">Discipline</Label>
              <Input id="discipline" value={discipline} onChange={e => setDiscipline(e.target.value)} placeholder="e.g. Frontend, Smart Contracts, Design" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="salary">Salary Range</Label>
              <Input id="salary" value={salaryRange} onChange={e => setSalaryRange(e.target.value)} placeholder="e.g. $120k – $160k" className="mt-1.5" />
            </div>

            <div className="flex gap-3 pt-2">
              <Button onClick={() => handleSubmit('ACTIVE')} disabled={saving}>
                {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save & Publish'}
              </Button>
              <Button variant="secondary" onClick={() => handleSubmit('DRAFT')} disabled={saving}>
                Save as Draft
              </Button>
              <Button variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
            </div>
          </div>

          {/* Preview */}
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-muted-foreground mb-3">Preview</p>
            <div className="sticky top-20">
              <JobCard job={previewJob} company={company} />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
