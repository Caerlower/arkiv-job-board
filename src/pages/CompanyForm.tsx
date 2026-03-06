import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, createCompany, updateCompany } from '@/lib/api';
import type { Company } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function CompanyFormPage() {
  const { walletAddress } = useWallet();
  const navigate = useNavigate();
  const [existing, setExisting] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!walletAddress) { setLoading(false); return; }
    getCompanyByCurrentWallet(walletAddress).then(c => {
      if (c) {
        setExisting(c);
        setName(c.name);
        setLogoUrl(c.logoUrl || '');
        setWebsiteUrl(c.websiteUrl || '');
        setLocation(c.location || '');
        setBio(c.bio || '');
      }
      setLoading(false);
    });
  }, [walletAddress]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Company name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !walletAddress) return;
    setSaving(true);
    try {
      const payload = { name: name.trim(), logoUrl: logoUrl.trim() || undefined, websiteUrl: websiteUrl.trim() || undefined, location: location.trim() || undefined, bio: bio.trim() || undefined };
      if (existing) {
        await updateCompany(existing.id, payload);
        toast.success('Company profile updated!');
      } else {
        await createCompany(payload, walletAddress);
        toast.success('Company profile created!');
      }
      navigate('/dashboard');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8"><p className="text-muted-foreground">Loading...</p></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground mb-6">
          {existing ? 'Edit Company Profile' : 'Create Company Profile'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="name">Company Name *</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your company name" className="mt-1.5" />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>
          <div>
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input id="logoUrl" value={logoUrl} onChange={e => setLogoUrl(e.target.value)} placeholder="https://example.com/logo.png" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="websiteUrl">Website URL</Label>
            <Input id="websiteUrl" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://yourcompany.com" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder="San Francisco, CA" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell job seekers about your company..." rows={4} className="mt-1.5" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : existing ? 'Save Changes' : 'Create Profile'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
