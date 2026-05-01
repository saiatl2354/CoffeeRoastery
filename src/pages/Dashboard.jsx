import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, TrendingUp, Package, ShoppingCart, Users, Flame } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_ORDER = ['pending', 'roasting', 'ready', 'shipped', 'delivered'];
const STATUS_COLOR = {
  pending: 'var(--yellow)',
  roasting: 'var(--accent)',
  ready: 'var(--accent-2)',
  shipped: 'var(--text-secondary)',
  delivered: 'var(--green)',
};

function StatusBadge({ status }) {
  const colors = {
    active: 'badge-green', low_stock: 'badge-yellow', out_of_stock: 'badge-red',
    pending: 'badge-yellow', roasting: 'badge-accent', ready: 'badge-teal',
    shipped: 'badge-muted', delivered: 'badge-green', cancelled: 'badge-red',
    scheduled: 'badge-accent', complete: 'badge-green',
    wholesale: 'badge-teal', direct: 'badge-muted',
  };
  return <span className={`badge ${colors[status] || 'badge-muted'}`}>{status.replace('_', ' ')}</span>;
}

export { StatusBadge };

export default function Dashboard() {
  const { inventory, orders, customers, production, activityLog } = useApp();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(o => ['pending','roasting','ready'].includes(o.status)).length;
  const lowStockItems = inventory.filter(i => i.status !== 'active').length;
  const scheduledBatches = production.filter(p => p.status === 'scheduled').length;
  const activeCustomers = customers.filter(c => c.account_status === 'active').length;

  // Revenue by coffee
  const revenueByItem = {};
  orders.forEach(o => {
    o.items.forEach(item => {
      revenueByItem[item.name] = (revenueByItem[item.name] || 0) + (item.qty_kg * item.price_per_kg);
    });
  });
  const chartData = Object.entries(revenueByItem)
    .map(([name, value]) => ({ name: name.split(' ').slice(0, 2).join(' '), value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Order status breakdown
  const statusCounts = STATUS_ORDER.map(s => ({
    label: s,
    count: orders.filter(o => o.status === s).length,
  }));

  // Alerts
  const alerts = inventory.filter(i => i.status !== 'active');

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Good morning ☕</h1>
        <p className="page-subtitle">Here's what's happening at the roastery today</p>
      </div>

      {/* Alert banners */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {alerts.map(item => (
            <div key={item.id} className={`alert-banner ${item.status === 'out_of_stock' ? 'danger' : 'warning'}`}>
              <AlertTriangle size={15} style={{ marginTop: 1, flexShrink: 0 }} />
              <div>
                <strong>{item.name}</strong> —{' '}
                {item.status === 'out_of_stock'
                  ? 'Out of stock. Needs urgent reorder.'
                  : `Low stock: ${item.green_stock_kg}kg green remaining (threshold: ${item.reorder_threshold_kg}kg)`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 0 })}</div>
          <div className="stat-sub">across {orders.length} orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Orders</div>
          <div className="stat-value">{pendingOrders}</div>
          <div className="stat-sub">pending fulfillment</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Stock Alerts</div>
          <div className="stat-value" style={{ color: lowStockItems > 0 ? 'var(--yellow)' : 'var(--green)' }}>
            {lowStockItems}
          </div>
          <div className="stat-sub">items need attention</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Scheduled Roasts</div>
          <div className="stat-value">{scheduledBatches}</div>
          <div className="stat-sub">upcoming batches</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Revenue by coffee chart */}
        <div className="card">
          <div className="card-title">Revenue by Coffee</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${v}`}
              />
              <Tooltip
                contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}
                labelStyle={{ color: 'var(--text-primary)' }}
                formatter={(v) => [`$${v}`, 'Revenue']}
              />
              <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? 'var(--accent)' : 'var(--bg-3)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Order pipeline */}
        <div className="card">
          <div className="card-title">Order Pipeline</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {statusCounts.map(({ label, count }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 80, fontSize: 11, textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                  {label}
                </div>
                <div style={{ flex: 1, background: 'var(--border)', borderRadius: 2, height: 6, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(count / orders.length) * 100}%`,
                    background: STATUS_COLOR[label],
                    borderRadius: 2,
                  }} />
                </div>
                <div style={{ width: 20, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                  {count}
                </div>
              </div>
            ))}
          </div>

          <hr className="divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
            <span>{activeCustomers} active customers</span>
            <span className="font-mono">{orders.filter(o => o.channel === 'wholesale').length} wholesale</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent orders */}
        <div className="card">
          <div className="card-title">Recent Orders</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map(order => (
                  <tr key={order.id}>
                    <td className="td-mono" style={{ color: 'var(--text-muted)' }}>{order.id}</td>
                    <td className="td-primary" style={{ fontSize: 12 }}>{order.customer_name}</td>
                    <td className="font-mono" style={{ color: 'var(--accent-light)', fontSize: 12 }}>
                      ${order.total.toFixed(2)}
                    </td>
                    <td><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity log snippet */}
        <div className="card">
          <div className="card-title">Recent Activity</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {activityLog.slice(0, 5).map((log, i) => (
              <div key={log.id} style={{
                display: 'flex',
                gap: 12,
                padding: '10px 0',
                borderBottom: i < 4 ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: log.category === 'alerts' ? 'var(--yellow)' : log.category === 'orders' ? 'var(--accent)' : log.category === 'production' ? 'var(--accent-2)' : 'var(--text-muted)',
                  flexShrink: 0,
                  marginTop: 6,
                }} />
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.4 }}>{log.detail}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                    {log.user} · {format(new Date(log.timestamp), 'MMM d, h:mm a')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
