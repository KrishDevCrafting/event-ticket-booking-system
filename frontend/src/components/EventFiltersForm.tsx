import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import type { EventSearchFilters } from '../types/api';

interface EventFiltersFormProps {
  categories: string[];
  venues?: string[];
  activeCategory: string;
  externalSearchName?: string;
  onSelectCategory: (category: string) => void;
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

export function EventFiltersForm({
  categories,
  venues = [],
  activeCategory,
  externalSearchName,
  onSelectCategory,
  onSearch,
  onReset,
  isSearching,
}: EventFiltersFormProps) {
  const venueListId = useId();
  const [filters, setFilters] = useState<EventSearchFilters>(INITIAL_FILTERS);

  useEffect(() => {
    if (externalSearchName !== undefined) {
      setFilters((prev) => ({ ...prev, name: externalSearchName }));
    }
  }, [externalSearchName]);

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
    <div className="space-y-4">
      <fieldset className="flex flex-wrap items-center gap-2 border-0 p-0">
        <legend className="visually-hidden">Filter by category</legend>
        <button
          type="button"
          aria-pressed={activeCategory === 'All'}
          onClick={() => {
            setFilters((prev) => ({ ...prev, category: '' }));
            onSelectCategory('All');
          }}
          className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-100 ${
            activeCategory === 'All'
              ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container'
          }`}
        >
          All events
        </button>

        {categories.map((cat) => {
          const selected = activeCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setFilters((prev) => ({ ...prev, category: cat }));
                onSelectCategory(cat);
              }}
              className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-100 ${
                selected
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </fieldset>

      <div
        role="search"
        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
      >
        <form onSubmit={handleSubmit} aria-label="Filter events" className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-name"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Event Name
              </label>
              <input
                id="filter-name"
                name="name"
                type="search"
                value={filters.name ?? ''}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. After Hours"
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:placeholder:text-dark-outline dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-venue"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Venue
              </label>
              <input
                id="filter-venue"
                name="venue"
                type="text"
                list={venueListId}
                value={filters.venue ?? ''}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="e.g. Mumbai, Hyderabad, Delhi"
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:placeholder:text-dark-outline dark:focus:border-dark-primary"
              />
              <datalist id={venueListId}>
                {venues.map((venueOption) => (
                  <option key={venueOption} value={venueOption} />
                ))}
              </datalist>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-category"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Category
              </label>
              <input
                id="filter-category"
                name="category"
                type="text"
                value={filters.category ?? ''}
                onChange={(e) => updateField('category', e.target.value)}
                placeholder="e.g. Music, Technology"
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:placeholder:text-dark-outline dark:focus:border-dark-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-min-price"
                  className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Min Price (₹)
                </label>
                <input
                  id="filter-min-price"
                  name="minPrice"
                  type="number"
                  min={0}
                  value={filters.minPrice ?? ''}
                  onChange={(e) => updateField('minPrice', e.target.value)}
                  className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-max-price"
                  className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Max Price (₹)
                </label>
                <input
                  id="filter-max-price"
                  name="maxPrice"
                  type="number"
                  min={0}
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => updateField('maxPrice', e.target.value)}
                  className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-start-date"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                From Date
              </label>
              <input
                id="filter-start-date"
                name="startDate"
                type="date"
                value={filters.startDate ?? ''}
                onChange={(e) => updateField('startDate', e.target.value)}
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-end-date"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                To Date
              </label>
              <input
                id="filter-end-date"
                name="endDate"
                type="date"
                value={filters.endDate ?? ''}
                onChange={(e) => updateField('endDate', e.target.value)}
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex items-end gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={isSearching}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{isSearching ? 'Searching...' : 'Apply Filters'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
