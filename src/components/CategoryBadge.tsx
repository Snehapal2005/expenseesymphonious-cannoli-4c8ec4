import { CATEGORY_META, type Category } from '../lib/ai-classifier';

interface CategoryBadgeProps {
  category: Category | string;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category as Category] ?? CATEGORY_META.Others;
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${pad}`}
      style={{
        color: meta.chartColor,
        backgroundColor: meta.chartColor + '20',
        border: `1px solid ${meta.chartColor}40`,
      }}
    >
      <span>{meta.icon}</span>
      {meta.label}
    </span>
  );
}
