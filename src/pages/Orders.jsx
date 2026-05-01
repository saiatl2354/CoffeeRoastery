import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Edit2, Trash2, X, ShoppingCart, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_OPTIONS = ['pending', 'roasting', 'ready', 'shipped', 'delivered', 'cancelled'];

function StatusBadge({ status }) {
  const map = {
    pending: 'badge-yellow', roasting: 'badge-accent', ready: 'badge-teal',
    shipped: 'badge-muted', delivered: 'badge-green', cancelled: 'badge-red',
  };
  return <span className={`badge ${map[status] || 'badge-muted'}`}>{status}</span>;
}

function OrderDetail({ order, onClose, onUpdateStatus, onDelete }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">{order.id}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{order.customer_name}</div>
          </div>
          <button className="btn btn-icon" onClick={onClose}><X size={14} /></button>
        </div>
        <div className="modal-body">
          <div className="form-row" style={{ marginBottom: 16 }}>
            <div>
              <div className="form-label">Channel</div>
              <span className={`badge ${order.channel === 'wholesale' ? 'badge-teal' : 'badge-muted'}`}>{order.channel}</span>
            </div>
            <div>
              <div className="form-label">Payment</div>
              <span className={`badge ${order.paid ? 'badge-green' : 'badge-red'}`}>{order.paid ? 'Paid' : 'Unpaid'}</span>
            </div>
            <div>
              <div className="form-label">Date Placed</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{order.date_placed}</div>
            </div>
            <div>
              <div className="form-label">Required By</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{order.date_required}</div>
            </div>
          </div>

          <div className="form-label" style={{ marginBottom: 8 }}>Line Items</div>
          <table style={{ marginBottom: 16 }}>
            <thead>
              <tr>
                <th>Coffee</th>
                <th>Qty (kg)</th>
                <th>Rate</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td className="td-primary" style={{ fontSize: 12 }}>{item.name}</td>
                  <td className="font-mono" style={{ fontSize: 12 }}>{item.qty_kg}kg</td>
                  <td className="font-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>${item.price_per_kg}/kg</td>
                  <td className="font-mono" style={{ fontSize: 12, color: 'var(--accent-light)' }}>
                    ${(item.qty_kg * item.price_per_kg).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'column', alignItems: 'flex-end', gap: 4, fontSize: 13 }}>
            <div style={{ color: 'var(--text-muted)' }}>Subtotal: <span className="font-mono">${order.subtotal.toFixed(2)}</span></div>
            {order.shipping > 0 && <div style={{ color: 'var(--text-muted)' }}>Shipping: <span className="font-mono">${order.shipping.toFixed(2)}</span></div>}
            <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15, marginTop: 4 }}>
              Total: <span className="font-mono" style={{ color: 'var(--accent-light)' }}>${order.total.toFixed(2)}</span>
            </div>
          </div>

          {order.notes && (
            <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--bg-3)', borderRadius: 'var(--radius)', fontSize: 12, color: 'var(--text-secondary)', borderLeft: '2px solid var(--border-light)' }}>
              {order.notes}
            </div>
          )}

          <hr className="divider" />
          <div className="form-group">
            <label className="form-label">Update Status</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STATUS_OPTIONS.map(s => (
                <button
                  key={s}
                  className={`btn btn-sm ${order.status === s ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onUpdateStatus(order.id, s)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-danger btn-sm" onClick={() => { onDelete(order.id); onClose(); }}>
            <Trash2 size={12} /> Delete Order
          </button>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  const { orders, customers, inventory, addOrder, updateOrder, deleteOrder } = useApp();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterChannel, setFilterChannel] = useState('all');
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  // New order form
  const [newOrder, setNewOrder] = useState({
    customer_id: '', customer_name: '', channel: 'wholesale',
    date_placed: new Date().toISOString().split('T')[0],
    date_required: '', status: 'pending', items: [], notes: '', paid: false,
  });
  const [orderItems, setOrderItems] = useState([{ inventory_id: '', name: '', qty_kg: 1, price_per_kg: 0 }]);

  const filtered = orders.filter(o => {
    const matchSearch = o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchChannel = filterChannel === 'all' || o.channel === filterChannel;
    return matchSearch && matchStatus && matchChannel;
  });

  const handleAddOrderItem = () => setOrderItems(prev => [...prev, { inventory_id: '', name: '', qty_kg: 1, price_per_kg: 0 }]);
  const handleRemoveOrderItem = (i) => setOrderItems(prev => prev.filter((_, idx) => idx !== i));
  const handleItemChange = (i, field, value) => {
    setOrderItems(prev => {
      const updated = [...prev];
      updated[i] = { ...updated[i], [field]: value };
      if (field === 'inventory_id') {
        const inv = inventory.find(inv => inv.id === value);
        if (inv) {
          updated[i].name = inv.name;
          updated[i].price_per_kg = inv.sell_price_per_kg;
        }
      }
      return updated;
    });
  };

  const handleCustomerChange = (id) => {
    const c = customers.find(c => c.id === id);
    setNewOrder(o => ({ ...o, customer_id: id, customer_name: c?.name || '', channel: c?.type || 'wholesale' }));
  };

  const handleSaveOrder = () => {
    const items = orderItems.filter(i => i.inventory_id && i.qty_kg > 0);
    const subtotal = items.reduce((s, i) => s + i.qty_kg * i.price_per_kg, 0);
    const shipping = newOrder.channel === 'direct' ? 8.50 : 0;
    addOrder({
      ...newOrder,
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
    });
    setShowAdd(false);
    setOrderItems([{ inventory_id: '', name: '', qty_kg: 1, price_per_kg: 0 }]);
    setNewOrder({ customer_id: '', customer_name: '', channel: 'wholesale', date_placed: new Date().toISOString().split('T')[0], date_required: '', status: 'pending', items: [], notes: '', paid: false });
  };

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <p className="page-subtitle">Track and manage wholesale and direct customer orders</p>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <Search size={13} />
          <input placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
          <option value="all">All Channels</option>
          <option value="wholesale">Wholesale</option>
          <option value="direct">Direct</option>
        </select>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)} style={{ marginLeft: 'auto' }}>
          <Plus size={14} /> New Order
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Required</th>
                <th>Channel</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9}><div className="empty-state"><ShoppingCart /><div>No orders found</div></div></td></tr>
              )}
              {filtered.map(order => (
                <tr key={order.id}>
                  <td className="td-mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{order.id}</td>
                  <td className="td-primary" style={{ fontSize: 12 }}>{order.customer_name}</td>
                  <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.date_placed}</td>
                  <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.date_required}</td>
                  <td>
                    <span className={`badge ${order.channel === 'wholesale' ? 'badge-teal' : 'badge-muted'}`} style={{ fontSize: 10 }}>
                      {order.channel}
                    </span>
                  </td>
                  <td className="font-mono" style={{ color: 'var(--accent-light)', fontSize: 12 }}>
                    ${order.total.toFixed(2)}
                  </td>
                  <td>
                    <span className={`badge ${order.paid ? 'badge-green' : 'badge-red'}`} style={{ fontSize: 10 }}>
                      {order.paid ? 'Paid' : 'Unpaid'}
                    </span>
                  </td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>
                    <button className="btn btn-icon btn-sm" onClick={() => setSelected(order)}>
                      <Edit2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail modal */}
      {selected && (
        <OrderDetail
          order={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={(id, status) => { updateOrder(id, { status }); setSelected(o => ({ ...o, status })); }}
          onDelete={deleteOrder}
        />
      )}

      {/* Add order modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <span className="modal-title">New Order</span>
              <button className="btn btn-icon" onClick={() => setShowAdd(false)}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <select className="form-select" value={newOrder.customer_id} onChange={e => handleCustomerChange(e.target.value)}>
                    <option value="">Select customer...</option>
                    {customers.filter(c => c.account_status === 'active').map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Channel</label>
                  <select className="form-select" value={newOrder.channel} onChange={e => setNewOrder(o => ({ ...o, channel: e.target.value }))}>
                    <option value="wholesale">Wholesale</option>
                    <option value="direct">Direct</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date Placed</label>
                  <input className="form-input" type="date" value={newOrder.date_placed} onChange={e => setNewOrder(o => ({ ...o, date_placed: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Required By</label>
                  <input className="form-input" type="date" value={newOrder.date_required} onChange={e => setNewOrder(o => ({ ...o, date_required: e.target.value }))} />
                </div>
              </div>

              <div className="form-label" style={{ marginBottom: 8 }}>Line Items</div>
              {orderItems.map((item, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, marginBottom: 8 }}>
                  <select className="form-select" value={item.inventory_id} onChange={e => handleItemChange(i, 'inventory_id', e.target.value)}>
                    <option value="">Select coffee...</option>
                    {inventory.filter(inv => inv.status !== 'out_of_stock').map(inv => (
                      <option key={inv.id} value={inv.id}>{inv.name}</option>
                    ))}
                  </select>
                  <input className="form-input" type="number" placeholder="kg" value={item.qty_kg}
                    onChange={e => handleItemChange(i, 'qty_kg', Number(e.target.value))} />
                  <input className="form-input" type="number" step="0.01" placeholder="$/kg" value={item.price_per_kg}
                    onChange={e => handleItemChange(i, 'price_per_kg', Number(e.target.value))} />
                  <button className="btn btn-icon" onClick={() => handleRemoveOrderItem(i)} disabled={orderItems.length === 1}>
                    <X size={12} />
                  </button>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" onClick={handleAddOrderItem} style={{ marginBottom: 16 }}>
                <Plus size={12} /> Add Item
              </button>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" value={newOrder.notes} onChange={e => setNewOrder(o => ({ ...o, notes: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" id="paid" checked={newOrder.paid} onChange={e => setNewOrder(o => ({ ...o, paid: e.target.checked }))} />
                <label htmlFor="paid" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Mark as paid</label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveOrder} disabled={!newOrder.customer_id}>
                Create Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
