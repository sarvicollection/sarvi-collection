import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  title = 'Nothing found',
  description = 'Try adjusting your filters or browse our latest arrivals.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 border border-dashed border-neutral-200 rounded-xl bg-neutral-50/50">
      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-4 text-neutral-500">
        <PackageOpen className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
      <p className="mt-1 text-sm text-neutral-500 max-w-sm">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center px-5 py-2.5 text-sm font-medium bg-neutral-950 text-white rounded-md hover:bg-neutral-800 transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center px-5 py-2.5 text-sm font-medium bg-neutral-950 text-white rounded-md hover:bg-neutral-800 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

