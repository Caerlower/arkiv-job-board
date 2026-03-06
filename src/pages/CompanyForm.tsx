import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAccount, useChainId } from 'wagmi';
import { useWallet } from '@/lib/wallet';
import { getCompanyByCurrentWallet, createCompany } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const KAOLIN_CHAIN_ID = 60138453025;

export default function CompanyFormPage() {
  const { walletAddress } = useWallet();
  const { address, connector } = useAccount();
  const chainId = useChainId();
  const navigate = useNavigate();
  const isWrongNetwork = chainId !== KAOLIN_CHAIN_ID && chainId !== 0;
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!walletAddress) { setLoading(false); return; }
    getCompanyByCurrentWallet(walletAddress).then(c => {
      if (c) navigate('/dashboard');
      setLoading(false);
    });
  }, [walletAddress, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Company name is required');
      return;
    }
    if (!walletAddress || !connector || !address) {
      toast.error('Wallet not ready. Try switching to Kaolin network.');
      return;
    }
    if (isWrongNetwork) {
      toast.error('Switch your wallet to Kaolin network (Arkiv testnet).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const company = await createCompany({ name: name.trim() }, connector, address);
      const explorerUrl = company.txHash
        ? `https://explorer.kaolin.hoodi.arkiv.network/tx/${company.txHash}`
        : null;
      toast.success('Company created on Arkiv!', {
        description: explorerUrl ? 'View transaction on block explorer' : undefined,
        action: explorerUrl
          ? { label: 'View tx', onClick: () => window.open(explorerUrl, '_blank') }
          : undefined,
      });
      navigate('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.toLowerCase().includes('insufficient') || message.toLowerCase().includes('funds')) {
        toast.error('Insufficient funds. Get test ETH from the faucet.');
      } else {
        setError(message);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8 max-w-6xl"><p className="text-muted-foreground">Loading...</p></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-6">Create Company</h1>

        {isWrongNetwork && (
          <div className="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 text-sm">
            Switch your wallet to <strong>Kaolin</strong> (Arkiv testnet). Get test ETH from the{' '}
            <a href="https://kaolin.hoodi.arkiv.network/faucet" target="_blank" rel="noopener noreferrer" className="underline">faucet</a>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="name">Company Name *</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your company name" className="mt-1.5" />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Creating...' : 'Create Company'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
