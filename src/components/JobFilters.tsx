import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import type { JobFiltersType, LocationType, EmploymentType, Seniority } from '@/lib/types';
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

function toggleArray<T>(arr: T[] | undefined, val: T): T[] {
  const a = arr || [];
  return a.includes(val) ? a.filter(v => v !== val) : [...a, val];
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function FilterContent({ filters, onChange }: Props) {
  return (
    <div className="space-y-6">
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

      <Button
        variant="ghost"
        size="sm"
        className="w-full"
        onClick={() => onChange({ search: filters.search, sort: filters.sort })}
      >
        Clear all filters
      </Button>
    </div>
  );
}

export default function JobFilters({ filters, onChange }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Search + Sort bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs, companies..."
            className="pl-10"
            value={filters.search || ''}
            onChange={e => onChange({ ...filters, search: e.target.value })}
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={filters.sort || 'newest'}
            onValueChange={v => onChange({ ...filters, sort: v as JobFiltersType['sort'] })}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="expiring">Expiring soon</SelectItem>
            </SelectContent>
          </Select>

          {/* Mobile filter trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="outline" size="icon">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <div className="mt-6">
                <h3 className="font-display font-semibold text-lg mb-4">Filters</h3>
                <FilterContent filters={filters} onChange={f => { onChange(f); }} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop sidebar (rendered in parent layout) */}
      <div className="hidden md:block w-56 flex-shrink-0">
        <div className="sticky top-20">
          <h3 className="font-display font-semibold text-sm mb-4 text-foreground">Filters</h3>
          <FilterContent filters={filters} onChange={onChange} />
        </div>
      </div>
    </>
  );
}
