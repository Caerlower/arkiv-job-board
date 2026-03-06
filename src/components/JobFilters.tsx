import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import type { JobFiltersType, LocationType, EmploymentType, Seniority, JobStatus } from '@/lib/types';
import { useState } from 'react';

type Props = {
  filters: JobFiltersType;
  onChange: (f: JobFiltersType) => void;
};

const locationOptions: { value: LocationType; label: string }[] = [
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'ONSITE', label: 'On-site' },
];

const employmentOptions: { value: EmploymentType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

const seniorityOptions: { value: Seniority; label: string }[] = [
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MID', label: 'Mid-level' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'LEAD', label: 'Lead' },
];

const statusOptions: { value: JobStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'FILLED', label: 'Filled' },
  { value: 'EXPIRED', label: 'Expired' },
];

const DISCIPLINE_ANY = '__any__';
const disciplineOptions: { value: string; label: string }[] = [
  { value: DISCIPLINE_ANY, label: 'Any discipline' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Design', label: 'Design' },
  { value: 'Product', label: 'Product' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Operations', label: 'Operations' },
  { value: 'Sales', label: 'Sales' },
  { value: 'Other', label: 'Other' },
];

function toggleArray<T>(arr: T[] | undefined, val: T): T[] {
  const a = arr || [];
  return a.includes(val) ? a.filter(v => v !== val) : [...a, val];
}

function toggleStatus(current: JobStatus[] | undefined, status: JobStatus): JobStatus[] | undefined {
  const next = toggleArray(current ?? ['ACTIVE'], status).filter((x): x is JobStatus => Boolean(x));
  return next.length > 0 ? next : undefined;
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">{title}</h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

export function FilterContent({ filters, onChange }: Props) {
  const statusList = filters.status ?? ['ACTIVE'];
  return (
    <div className="space-y-6">
      <FilterSection title="Status">
        {statusOptions.map(o => (
          <label key={o.value} className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={statusList.includes(o.value)}
              onCheckedChange={() => onChange({ ...filters, status: toggleStatus(filters.status, o.value) })}
            />
            <span className="text-sm text-muted-foreground">{o.label}</span>
          </label>
        ))}
      </FilterSection>
      <FilterSection title="Location">
        {locationOptions.map(o => (
          <label key={o.value} className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filters.locationType?.includes(o.value) || false}
              onCheckedChange={() => onChange({ ...filters, locationType: toggleArray(filters.locationType, o.value) })}
            />
            <span className="text-sm text-muted-foreground">{o.label}</span>
          </label>
        ))}
      </FilterSection>
      <FilterSection title="Employment Type">
        {employmentOptions.map(o => (
          <label key={o.value} className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filters.employmentType?.includes(o.value) || false}
              onCheckedChange={() => onChange({ ...filters, employmentType: toggleArray(filters.employmentType, o.value) })}
            />
            <span className="text-sm text-muted-foreground">{o.label}</span>
          </label>
        ))}
      </FilterSection>
      <FilterSection title="Seniority">
        {seniorityOptions.map(o => (
          <label key={o.value} className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filters.seniority?.includes(o.value) || false}
              onCheckedChange={() => onChange({ ...filters, seniority: toggleArray(filters.seniority, o.value) })}
            />
            <span className="text-sm text-muted-foreground">{o.label}</span>
          </label>
        ))}
      </FilterSection>
      <FilterSection title="Discipline">
        <Select
          value={filters.discipline ?? DISCIPLINE_ANY}
          onValueChange={v => onChange({ ...filters, discipline: v === DISCIPLINE_ANY ? undefined : v })}
        >
          <SelectTrigger className="w-full bg-transparent border-border">
            <SelectValue placeholder="Any discipline" />
          </SelectTrigger>
          <SelectContent>
            {disciplineOptions.map(o => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterSection>
      <Button
        variant="ghost"
        size="sm"
        className="w-full text-muted-foreground"
        onClick={() => onChange({ search: filters.search, sort: filters.sort, status: undefined })}
      >
        Clear filters
      </Button>
    </div>
  );
}

export default function JobFilters({ filters, onChange }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs, companies..."
            className="pl-10 bg-card border-border"
            value={filters.search || ''}
            onChange={e => onChange({ ...filters, search: e.target.value })}
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={filters.sort || 'newest'}
            onValueChange={v => onChange({ ...filters, sort: v as JobFiltersType['sort'] })}
          >
            <SelectTrigger className="w-[160px] bg-card border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="expiring">Expiring soon</SelectItem>
            </SelectContent>
          </Select>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="outline" size="icon">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-card">
              <p className="section-heading mt-2 mb-4">Filters</p>
              <FilterContent filters={filters} onChange={onChange} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  );
}
