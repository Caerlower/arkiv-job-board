import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Briefcase, Menu } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const navLinks = [
  { to: '/jobs', label: 'Browse Jobs' },
  { to: '/dashboard/jobs/new', label: 'Post a Job' },
  { to: '/dashboard', label: 'My Company' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-14 items-center justify-between px-4 max-w-6xl">
          <Link to="/" className="flex items-center gap-2 font-semibold text-foreground">
            <Briefcase className="h-5 w-5 text-primary" />
            Arkiv Jobs
          </Link>

          <nav className="hidden md:flex items-center gap-0">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  isActive(l.to) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center">
            <ConnectButton />
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-foreground">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-card">
              <div className="flex flex-col gap-1 mt-8">
                {navLinks.map(l => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`px-4 py-3 rounded-md text-sm font-medium ${
                      isActive(l.to) ? 'text-primary bg-primary/5' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="border-t border-border pt-4 mt-4">
                  <ConnectButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-6 max-w-6xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Briefcase className="h-4 w-4 text-primary" />
              Arkiv Jobs
            </div>
            <nav className="flex gap-6 text-sm text-muted-foreground">
              <Link to="/jobs" className="hover:text-foreground transition-colors">Browse Jobs</Link>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">For Companies</Link>
              <a href="https://arkiv.network" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">About Arkiv</a>
            </nav>
            <p className="text-xs text-muted-foreground">Powered by Arkiv · Own your professional data</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
