import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Edit2, Trash2, X, Users } from 'lucide-react';

function CustomerModal({ customer, onClose, onSave }) {
  const isEdit = !!customer?.id;
  const [form, setForm] = useState(customer || {
    name: '', type: 'wholesale', contact_name: '', email: '', phone: '',
    address: '', notes: '', account_status: 'active', credit_limit: 0,
    since: new Date().toISOString().split('T')[0],
    total_orders: 0, total_spent: 0, preferred_roasts: [],
  });

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? `Edit — ${customer.name}` : 'New Customer'}</span>
          <button className="btn btn-icon" onClick={onClose}><X size={14} /></button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Business / Customer Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option value="wholesale">Wholesale</option>
                <option value="direct">Direct / Consumer</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Contact Name</label>
              <input className="form-input" value={form.contact_name} onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Customer Since</label>
              <input className="form-input" type="date" value={form.since} onChange={e => setForm(f => ({ ...f, since: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Account Status</label>
              <select className="form-select" value={form.account_status} onChange={e => setForm(f => ({ ...f, account_status: e.target.value }))}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Credit Limit ($)</label>
              <input className="form-input" type="number" value={form.credit_limit} onChange={e => setForm(f => ({ ...f, credit_limit: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)} disabled={!form.name}>
            {isEdit ? 'Save Changes' : 'Add Customer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const { customers, orders, addCustomer, updateCustomer, deleteCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [modal, setModal] = useState(null); // null | 'add' | customer
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.contact_name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || c.type === filterType;
    const matchStatus = filterStatus === 'all' || c.account_status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const handleSave = (form) => {
    if (modal === 'add') {
      addCustomer(form);
    } else {
      updateCustomer(modal.id, form);
    }
    setModal(null);
  };

  const getCustomerOrders = (id) => orders.filter(o => o.customer_id === id);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <p className="page-subtitle">Wholesale accounts and direct consumers</p>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <Search size={13} />
          <input placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="wholesale">Wholesale</option>
          <option value="direct">Direct</option>
        </select>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button className="btn btn-primary" onClick={() => setModal('add')} style={{ marginLeft: 'auto' }}>
          <Plus size={14} /> Add Customer
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 && (
          <div className="card">
            <div className="empty-state"><Users /><div>No customers found</div></div>
          </div>
        )}
        {filtered.map(customer => {
          const custOrders = getCustomerOrders(customer.id);
          const isExpanded = expanded === customer.id;
          return (
            <div key={customer.id} className="card" style={{ padding: 0 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.5fr 1fr 1fr 1fr 100px',
                  alignItems: 'center',
                  padding: '14px 20px',
                  cursor: 'pointer',
                  gap: 16,
                }}
                onClick={() => setExpanded(isExpanded ? null : customer.id)}
              >
                <div>
                  <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 13 }}>{customer.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{customer.contact_name} · {customer.email}</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.address?.split(',').slice(-2).join(',').trim()}</div>
                <div>
                  <span className={`badge ${customer.type === 'wholesale' ? 'badge-teal' : 'badge-muted'}`} style={{ fontSize: 10 }}>
                    {customer.type}
                  </span>
                </div>
                <div className="font-mono" style={{ fontSize: 12, color: 'var(--accent-light)' }}>
                  ${customer.total_spent.toLocaleString()}
                </div>
                <div>
                  <span className={`badge ${customer.account_status === 'active' ? 'badge-green' : 'badge-muted'}`} style={{ fontSize: 10 }}>
                    {customer.account_status}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  <button className="btn btn-icon btn-sm" onClick={e => { e.stopPropagation(); setModal(customer); }}><Edit2 size={12} /></button>
                  <button className="btn btn-icon btn-sm" style={{ color: 'var(--red)' }} onClick={e => { e.stopPropagation(); setDeleteConfirm(customer); }}><Trash2 size={12} /></button>
                </div>
              </div>

              {isExpanded && (
                <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px', background: 'var(--bg-3)' }}>
                  <div className="grid-3" style={{ marginBottom: 16 }}>
                    <div>
                      <div className="form-label">Phone</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.phone || '—'}</div>
                    </div>
                    <div>
                      <div className="form-label">Customer Since</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.since}</div>
                    </div>
                    <div>
                      <div className="form-label">Credit Limit</div>
                      <div className="font-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {customer.credit_limit > 0 ? `$${customer.credit_limit.toLocaleString()}` : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="form-label">Total Orders</div>
                      <div className="font-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.total_orders}</div>
                    </div>
                    <div>
                      <div className="form-label">Preferred Roasts</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.preferred_roasts?.join(', ') || '—'}</div>
                    </div>
                  </div>
                  {customer.notes && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 12px', background: 'var(--bg-2)', borderRadius: 'var(--radius)', borderLeft: '2px solid var(--border-light)', marginBottom: 16 }}>
                      {customer.notes}
                    </div>
                  )}
                  {custOrders.length > 0 && (
                    <>
                      <div className="form-label" style={{ marginBottom: 8 }}>Order History</div>
                      <table style={{ fontSize: 12 }}>
                        <thead>
                          <tr>
                            <th>Order</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {custOrders.map(o => (
                            <tr key={o.id}>
                              <td className="font-mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{o.id}</td>
                              <td style={{ color: 'var(--text-secondary)' }}>{o.date_placed}</td>
                              <td className="font-mono" style={{ color: 'var(--accent-light)' }}>${o.total.toFixed(2)}</td>
                              <td>
                                <span className={`badge badge-${o.status === 'delivered' ? 'green' : o.status === 'pending' ? 'yellow' : 'muted'}`} style={{ fontSize: 10 }}>
                                  {o.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal && (
        <CustomerModal
          customer={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header"><span className="modal-title">Confirm Delete</span></div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)' }}>
                Remove <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong> from the system? Their order history will remain.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => { deleteCustomer(deleteConfirm.id); setDeleteConfirm(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
