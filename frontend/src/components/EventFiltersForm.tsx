import { RotateCcw, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { EventSearchFilters } from '../types/api';

interface EventFiltersFormProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset: () => void;
  isSearching: boolean;
}

const INITIAL_FILTERS: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function EventFiltersForm({ onSearch, onReset, isSearching }: EventFiltersFormProps) {
  const [filters, setFilters] = useState<EventSearchFilters>(INITIAL_FILTERS);

  function updateField(field: keyof EventSearchFilters, value: string) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    onReset();
  }

  return (
    <div role="search" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <form onSubmit={handleSubmit} aria-label="Filter events" className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-name" className="text-xs font-semibold text-slate-700">
              Event Name
            </label>
            <input
              id="filter-name"
              name="name"
              type="search"
              value={filters.name ?? ''}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. After Hours"
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="filter-venue" className="text-xs font-semibold text-slate-700">
              Venue
            </label>
            <input
              id="filter-venue"
              name="venue"
              type="text"
              value={filters.venue ?? ''}
              onChange={(e) => updateField('venue', e.target.value)}
              placeholder="e.g. Mumbai"
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="filter-category" className="text-xs font-semibold text-slate-700">
              Category
            </label>
            <input
              id="filter-category"
              name="category"
              type="text"
              value={filters.category ?? ''}
              onChange={(e) => updateField('category', e.target.value)}
              placeholder="e.g. Music, Tech"
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="filter-min-price" className="text-xs font-semibold text-slate-700">
                Min Price (₹)
              </label>
              <input
                id="filter-min-price"
                name="minPrice"
                type="number"
                min={0}
                value={filters.minPrice ?? ''}
                onChange={(e) => updateField('minPrice', e.target.value)}
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="filter-max-price" className="text-xs font-semibold text-slate-700">
                Max Price (₹)
              </label>
              <input
                id="filter-max-price"
                name="maxPrice"
                type="number"
                min={0}
                value={filters.maxPrice ?? ''}
                onChange={(e) => updateField('maxPrice', e.target.value)}
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="filter-start-date" className="text-xs font-semibold text-slate-700">
              From Date
            </label>
            <input
              id="filter-start-date"
              name="startDate"
              type="date"
              value={filters.startDate ?? ''}
              onChange={(e) => updateField('startDate', e.target.value)}
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="filter-end-date" className="text-xs font-semibold text-slate-700">
              To Date
            </label>
            <input
              id="filter-end-date"
              name="endDate"
              type="date"
              value={filters.endDate ?? ''}
              onChange={(e) => updateField('endDate', e.target.value)}
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="flex items-end gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={isSearching}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{isSearching ? 'Searching...' : 'Apply Filters'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
