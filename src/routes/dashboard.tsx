import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { DollarSign, Receipt, TrendingDown, Calendar } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { CategoryBadge } from '../components/CategoryBadge';
import { getAnalytics, getExpenses } from '../server/expenses.functions';
import { getToken, useAuth } from '../lib/auth-store';
import { CATEGORY_META, CATEGORIES, type Category } from '../lib/ai-classifier';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    Promise.all([
      getAnalytics({ data: { token } }),
      getExpenses({ data: { token } }),
    ]).then(([analytics, expenses]) => {
      setAnalytics(analytics);
      setRecentExpenses(expenses.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  const summaryCards = analytics ? [
    {
      label: 'Total Spent',
      value: `$${analytics.total.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-indigo-500',
      sub: `${analytics.count} expenses`,
    },
    {
      label: 'This Month',
      value: `$${analytics.monthlyTotal.toFixed(2)}`,
      icon: Calendar,
      color: 'bg-emerald-500',
      sub: 'current month',
    },
    {
      label: 'Top Category',
      value: analytics.count > 0
        ? Object.entries(analytics.byCategory as Record<string, number>)
            .sort(([, a], [, b]) => b - a)[0]?.[0] ?? '—'
        : '—',
      icon: TrendingDown,
      color: 'bg-orange-500',
      sub: 'most spending',
    },
    {
      label: 'Total Entries',
      value: String(analytics.count),
      icon: Receipt,
      color: 'bg-purple-500',
      sub: 'all time',
    },
  ] : [];

  // Monthly bar chart
  const monthlyLabels = analytics
    ? Object.keys(analytics.monthlyBreakdown).map(k => {
        const [y, m] = k.split('-');
        return new Date(+y, +m - 1).toLocaleString('default', { month: 'short' });
      })
    : [];
  const monthlyValues = analytics ? Object.values(analytics.monthlyBreakdown as Record<string, number>) : [];

  const barData = {
    labels: monthlyLabels,
    datasets: [{
      label: 'Spending ($)',
      data: monthlyValues,
      backgroundColor: 'rgba(99, 102, 241, 0.8)',
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  // Doughnut chart
  const catEntries = analytics
    ? CATEGORIES
        .map(c => ({ label: c, value: (analytics.byCategory as Record<string, number>)[c] || 0 }))
        .filter(e => e.value > 0)
    : [];

  const doughnutData = {
    labels: catEntries.map(e => `${CATEGORY_META[e.label as Category].icon} ${e.label}`),
    datasets: [{
      data: catEntries.map(e => e.value),
      backgroundColor: catEntries.map(e => CATEGORY_META[e.label as Category].chartColor + 'cc'),
      borderColor: catEntries.map(e => CATEGORY_META[e.label as Category].chartColor),
      borderWidth: 2,
    }],
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Welcome back, {user?.username} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Here's your financial overview
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryCards.map(card => (
                <div
                  key={card.label}
                  className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                    <div className={`${card.color} p-1.5 rounded-lg`}>
                      <card.icon size={14} className="text-white" />
                    </div>
                  </div>
                  <p className="text-xl font-bold text-slate-800 dark:text-white">{card.value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Bar chart */}
              <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
                  Monthly Spending (Last 6 Months)
                </h2>
                {monthlyValues.some(v => v > 0) ? (
                  <Bar
                    data={barData}
                    options={{
                      responsive: true,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: { color: 'rgba(148,163,184,0.1)' },
                          ticks: { color: '#94a3b8' },
                        },
                        x: {
                          grid: { display: false },
                          ticks: { color: '#94a3b8' },
                        },
                      },
                    }}
                  />
                ) : (
                  <EmptyChart />
                )}
              </div>

              {/* Doughnut chart */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
                  Spending by Category
                </h2>
                {catEntries.length > 0 ? (
                  <Doughnut
                    data={doughnutData}
                    options={{
                      responsive: true,
                      cutout: '65%',
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            color: '#94a3b8',
                            font: { size: 11 },
                            padding: 12,
                            boxWidth: 12,
                          },
                        },
                      },
                    }}
                  />
                ) : (
                  <EmptyChart />
                )}
              </div>
            </div>

            {/* Recent Expenses */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Recent Expenses
                </h2>
                <a
                  href="/expenses"
                  className="text-xs text-indigo-500 hover:text-indigo-400 font-medium"
                >
                  View all →
                </a>
              </div>
              {recentExpenses.length === 0 ? (
                <div className="px-5 py-8 text-center text-slate-400 text-sm">
                  No expenses yet.{' '}
                  <a href="/expenses/new" className="text-indigo-500 hover:underline">
                    Add your first one
                  </a>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentExpenses.map(exp => (
                    <li key={exp.id} className="flex items-center justify-between px-5 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">{CATEGORY_META[exp.category as Category]?.icon ?? '📌'}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                            {exp.description}
                          </p>
                          <p className="text-xs text-slate-400">{exp.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                        <CategoryBadge category={exp.category} />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          ${exp.amount.toFixed(2)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 h-56 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="lg:col-span-2 h-56 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
      No data yet
    </div>
  );
}
