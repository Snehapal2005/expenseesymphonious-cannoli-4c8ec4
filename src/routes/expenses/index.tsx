import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useRef } from 'react';
import { Search, Filter, Trash2, Edit3, Plus, ChevronDown } from 'lucide-react';
import { AppLayout } from '../../components/AppLayout';
import { CategoryBadge } from '../../components/CategoryBadge';
import { getExpenses, deleteExpense } from '../../server/expenses.functions';
import { getToken } from '../../lib/auth-store';
import { CATEGORIES, CATEGORY_META } from '../../lib/ai-classifier';

export const Route = createFileRoute('/expenses/')({
  component: ExpensesPage,
});

function ExpensesPage() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [deleting, setDeleting] = useState<number | null>(null);

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function load(q?: string, cat?: string) {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    try {
      const rows = await getExpenses({
        data: {
          token,
          search: q ?? search,
          category: cat ?? filterCat,
        },
      });
      setExpenses(rows);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function handleSearch(val: string) {
    setSearch(val);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => load(val, filterCat), 350);
  }

  function handleFilter(cat: string) {
    setFilterCat(cat);
    load(search, cat);
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this expense?')) return;
    const token = getToken();
    if (!token) return;
    setDeleting(id);
    try {
      await deleteExpense({ data: { token, id } });
      setExpenses(prev => prev.filter(e => e.id !== id));
    } finally {
      setDeleting(null);
    }
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Expenses</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {expenses.length} entries · Total: ${total.toFixed(2)}
            </p>
          </div>
          <button
            onClick={() => navigate({ to: '/expenses/new' })}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Add Expense
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search expenses…"
              className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={filterCat}
              onChange={e => handleFilter(e.target.value)}
              className="pl-8 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer transition-colors"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {CATEGORY_META[c].icon} {c}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">Loading…</div>
          ) : expenses.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-slate-400 text-sm mb-3">No expenses found</p>
              <button
                onClick={() => navigate({ to: '/expenses/new' })}
                className="text-indigo-500 hover:underline text-sm font-medium"
              >
                Add your first expense →
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Category</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-20">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {expenses.map(exp => (
                  <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {exp.date}
                    </td>
                    <td className="px-5 py-3">
                      <div>
                        <p className="font-medium text-slate-700 dark:text-slate-200">{exp.description}</p>
                        {exp.notes && (
                          <p className="text-xs text-slate-400 truncate max-w-xs">{exp.notes}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <CategoryBadge category={exp.category} />
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      ${exp.amount.toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => navigate({ to: '/expenses/$id', params: { id: String(exp.id) } })}
                          className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          disabled={deleting === exp.id}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
