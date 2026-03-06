import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAccount, useChainId } from 'wagmi';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, updateCompany } from '@/lib/api';
import type { Company } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const KAOLIN_CHAIN_ID = 60138453025;

export default function CompanyFormEditPage() {
  const { walletAddress } = useWallet();
  const { address, connector } = useAccount();
  const chainId = useChainId();
  const navigate = useNavigate();
  const isWrongNetwork = chainId !== KAOLIN_CHAIN_ID && chainId !== 0;
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!walletAddress) {
      setLoading(false);
      return;
    }
    getCompanyByCurrentWallet(walletAddress).then(c => {
      setCompany(c || null);
      if (c) {
        setName(c.name);
        setLogoUrl(c.logoUrl ?? '');
        setWebsiteUrl(c.websiteUrl ?? '');
        setLocation(c.location ?? '');
        setBio(c.bio ?? '');
      }
      setLoading(false);
    });
  }, [walletAddress]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) return;
    if (!name.trim()) {
      setError('Company name is required');
      return;
    }
    if (!connector || !address) {
      toast.error('Wallet not ready.');
      return;
    }
    if (isWrongNetwork) {
      toast.error('Switch your wallet to Kaolin network (Arkiv testnet).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateCompany(
        company.id,
        {
          name: name.trim(),
          logoUrl: logoUrl.trim() || undefined,
          websiteUrl: websiteUrl.trim() || undefined,
          location: location.trim() || undefined,
          bio: bio.trim() || undefined,
        },
        connector,
        address,
      );
      toast.success('Company profile updated.');
      navigate('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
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

  if (!company)
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-6xl">
        <h2 className="text-2xl font-bold text-foreground">No company found</h2>
        <p className="text-muted-foreground mt-2">Create a company first to edit your profile.</p>
        <Button className="mt-4" onClick={() => navigate('/dashboard/company')}>
          Create company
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
        <h1 className="text-2xl font-bold text-foreground mb-6">Edit company profile</h1>

        {isWrongNetwork && (
          <div className="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-sm">
            Switch your wallet to <strong>Kaolin</strong> (Arkiv testnet).
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="name">Company name *</Label>
            <Input
              id="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your company name"
              className="mt-1.5"
            />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
          </div>
          <div>
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input
              id="logoUrl"
              type="url"
              value={logoUrl}
              onChange={e => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="websiteUrl">Website URL</Label>
            <Input
              id="websiteUrl"
              type="url"
              value={websiteUrl}
              onChange={e => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. San Francisco, Remote"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Short description of your company..."
              rows={4}
              className="mt-1.5"
            />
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
