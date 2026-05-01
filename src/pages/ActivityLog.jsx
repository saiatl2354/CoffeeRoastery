import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { ScrollText, Package, ShoppingCart, Users, Flame, AlertTriangle } from 'lucide-react';

const CATEGORY_ICONS = {
  inventory: Package,
  orders: ShoppingCart,
  customers: Users,
  production: Flame,
  alerts: AlertTriangle,
};

const CATEGORY_COLORS = {
  inventory: 'var(--accent-light)',
  orders: 'var(--accent)',
  customers: 'var(--accent-2)',
  production: 'var(--yellow)',
  alerts: 'var(--red)',
};

const ACTION_LABELS = {
  inventory_updated: 'Inventory Updated',
  inventory_created: 'Item Added',
  inventory_deleted: 'Item Deleted',
  order_created: 'Order Created',
  order_status_update: 'Status Updated',
  order_deleted: 'Order Deleted',
  customer_created: 'Customer Added',
  customer_updated: 'Customer Updated',
  customer_deleted: 'Customer Deleted',
  roast_scheduled: 'Roast Scheduled',
  roast_completed: 'Roast Completed',
  production_updated: 'Batch Updated',
  production_deleted: 'Batch Deleted',
  low_stock_alert: 'Low Stock Alert',
};

export default function ActivityLog() {
  const { activityLog } = useApp();
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [search, setSearch] = useState('');

  const uniqueUsers = [...new Set(activityLog.map(l => l.user))];

  const filtered = activityLog.filter(log => {
    const matchCat = filterCategory === 'all' || log.category === filterCategory;
    const matchUser = filterUser === 'all' || log.user === filterUser;
    const matchSearch = !search || log.detail.toLowerCase().includes(search.toLowerCase()) || log.entity.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchUser && matchSearch;
  });

  // Group by date
  const grouped = filtered.reduce((acc, log) => {
    const date = log.timestamp.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(log);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort().reverse();

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Activity Log</h1>
        <p className="page-subtitle">A full audit trail of every change made in the system</p>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 24 }}>
        {Object.entries(CATEGORY_ICONS).map(([cat, Icon]) => {
          const count = activityLog.filter(l => l.category === cat).length;
          return (
            <div
              key={cat}
              className="card"
              style={{
                padding: '14px 16px',
                cursor: 'pointer',
                borderColor: filterCategory === cat ? CATEGORY_COLORS[cat] : undefined,
                background: filterCategory === cat ? `${CATEGORY_COLORS[cat]}10` : undefined,
              }}
              onClick={() => setFilterCategory(filterCategory === cat ? 'all' : cat)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Icon size={13} style={{ color: CATEGORY_COLORS[cat] }} />
                <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {cat}
                </span>
              </div>
              <div className="font-mono" style={{ fontSize: 20, fontWeight: 500, color: 'var(--text-primary)' }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="toolbar" style={{ marginBottom: 20 }}>
        <div className="search-bar">
          <ScrollText size={13} />
          <input placeholder="Search log entries..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="inventory">Inventory</option>
          <option value="orders">Orders</option>
          <option value="customers">Customers</option>
          <option value="production">Production</option>
          <option value="alerts">Alerts</option>
        </select>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterUser} onChange={e => setFilterUser(e.target.value)}>
          <option value="all">All Users</option>
          {uniqueUsers.map(u => <option key={u}>{u}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {filtered.length} / {activityLog.length} entries
        </div>
      </div>

      {/* Log entries */}
      {sortedDates.length === 0 && (
        <div className="card">
          <div className="empty-state"><ScrollText /><div>No log entries found</div></div>
        </div>
      )}

      {sortedDates.map(date => (
        <div key={date} style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <div className="card" style={{ padding: 0 }}>
            {grouped[date].map((log, i) => {
              const Icon = CATEGORY_ICONS[log.category] || ScrollText;
              const color = CATEGORY_COLORS[log.category] || 'var(--text-muted)';
              return (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 14,
                    padding: '12px 18px',
                    borderBottom: i < grouped[date].length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                >
                  {/* Icon dot */}
                  <div style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: `${color}18`,
                    border: `1px solid ${color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 1,
                  }}>
                    <Icon size={12} style={{ color }} />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>
                        {ACTION_LABELS[log.action] || log.action.replace(/_/g, ' ')}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: color, background: `${color}15`, padding: '1px 7px', borderRadius: 10 }}>
                        {log.entity}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.5 }}>
                      {log.detail}
                    </div>
                  </div>

                  {/* Meta */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {format(new Date(log.timestamp), 'h:mm a')}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {log.user}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
