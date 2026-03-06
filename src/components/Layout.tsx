import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Briefcase, Menu, X, Wallet, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useWallet } from '@/lib/wallet';

const navLinks = [
  { to: '/jobs', label: 'Browse Jobs' },
  { to: '/dashboard/jobs/new', label: 'Post a Job' },
  { to: '/dashboard', label: 'My Company' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isConnected, walletAddress, connect, disconnect } = useWallet();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
            <Briefcase className="h-6 w-6 text-primary" />
            Arkiv Jobs
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(l.to) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {isConnected ? (
              <>
                <span className="text-xs text-muted-foreground font-mono bg-muted px-3 py-1.5 rounded-md">
                  {walletAddress}
                </span>
                <Button variant="ghost" size="sm" onClick={disconnect}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button onClick={connect} size="sm">
                <Wallet className="h-4 w-4 mr-1" />
                Connect Wallet
              </Button>
            )}
          </div>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="flex flex-col gap-4 mt-8">
                {navLinks.map(l => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                      isActive(l.to) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="border-t pt-4 mt-2">
                  {isConnected ? (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground font-mono bg-muted px-3 py-2 rounded-md">
                        {walletAddress}
                      </p>
                      <Button variant="outline" size="sm" className="w-full" onClick={() => { disconnect(); setOpen(false); }}>
                        <LogOut className="h-4 w-4 mr-1" /> Disconnect
                      </Button>
                    </div>
                  ) : (
                    <Button className="w-full" onClick={() => { connect(); setOpen(false); }}>
                      <Wallet className="h-4 w-4 mr-1" /> Connect Wallet
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-display font-semibold text-foreground">
              <Briefcase className="h-5 w-5 text-primary" />
              Arkiv Jobs
            </div>
            <nav className="flex gap-6 text-sm text-muted-foreground">
              <Link to="/jobs" className="hover:text-foreground transition-colors">Browse Jobs</Link>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">For Companies</Link>
              <a href="https://arkiv.dev" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">About Arkiv</a>
            </nav>
            <p className="text-xs text-muted-foreground">Powered by Arkiv · Own your professional data</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
