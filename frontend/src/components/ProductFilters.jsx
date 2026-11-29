import { SlidersHorizontal, X } from 'lucide-react';

export default function ProductFilters({
  filters,
  onChange,
  onReset,
  metadata = { sizes: [], colours: [], brands: [] },
}) {
  const update = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters =
    filters.minPrice || filters.maxPrice || filters.size || filters.colour || filters.brand;

  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-950"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
          Price Range (₹)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => update('minPrice', e.target.value)}
            className="w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => update('maxPrice', e.target.value)}
            className="w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      {/* Sizes */}
      {metadata.sizes?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
            Size
          </h4>
          <div className="flex flex-wrap gap-2">
            {metadata.sizes.map((s) => {
              const active = filters.size === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => update('size', active ? '' : s)}
                  className={`px-3 py-1 text-xs font-medium rounded border transition-colors ${
                    active
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-900'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colours */}
      {metadata.colours?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
            Colour
          </h4>
          <div className="flex flex-wrap gap-2">
            {metadata.colours.map((c) => {
              const active = filters.colour === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => update('colour', active ? '' : c)}
                  className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                    active
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-900'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Brands */}
      {metadata.brands?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
            Brand
          </h4>
          <select
            value={filters.brand || ''}
            onChange={(e) => update('brand', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="">All Brands</option>
            {metadata.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}
    </aside>
  );
}

