import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Flame, ScrollText } from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/production', icon: Flame, label: 'Production' },
  { to: '/activity', icon: ScrollText, label: 'Activity Log' },
];

export default function Sidebar() {
  const { inventory, orders } = useApp();
  const lowStock = inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock').length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'roasting').length;

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: 'var(--nav-width)',
      height: '100vh',
      background: 'var(--bg-2)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 16,
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.3px',
          lineHeight: 1.2,
        }}>
          Coffee Website
        </div>
        <div style={{
          fontSize: 10,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: 'var(--accent)',
          marginTop: 4,
        }}>
          Roastery ERP
        </div>
      </div>

      {/* Nav links */}
      <div style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
        {navItems.map(({ to, icon: Icon, label }) => {
          const badge = label === 'Inventory' ? lowStock : label === 'Orders' ? pendingOrders : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 16px 10px 20px',
                margin: '1px 8px',
                borderRadius: 'var(--radius)',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--bg-3)' : 'transparent',
                transition: 'all 0.12s ease',
              })}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon size={15} style={{ opacity: 0.8 }} />
                {label}
              </span>
              {badge > 0 && (
                <span style={{
                  background: 'var(--accent)',
                  color: '#fff',
                  borderRadius: '10px',
                  padding: '1px 7px',
                  fontSize: 10,
                  fontWeight: 600,
                  lineHeight: '16px',
                  minWidth: 18,
                  textAlign: 'center',
                }}>
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        color: 'var(--text-muted)',
      }}>
        <div>Portland, OR</div>
        <div style={{ marginTop: 2, fontFamily: 'var(--font-mono)' }}>
          {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
    </nav>
  );
}
