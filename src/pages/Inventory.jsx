import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Edit2, Trash2, X, AlertTriangle, Package } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { active: 'badge-green', low_stock: 'badge-yellow', out_of_stock: 'badge-red' };
  return <span className={`badge ${map[status] || 'badge-muted'}`}>{status.replace('_', ' ')}</span>;
}

const ROAST_LEVELS = ['Light', 'Medium', 'Medium-Dark', 'Dark'];
const PROCESSES = ['Washed', 'Natural', 'Honey', 'Wet-Hulled'];

const EMPTY_FORM = {
  name: '', origin: '', region: '', process: 'Washed', altitude: '',
  flavor_notes: [], roast_level: 'Medium', green_stock_kg: '', roasted_stock_kg: '',
  reorder_threshold_kg: '', cost_per_kg: '', sell_price_per_kg: '',
  supplier_id: 'SUP-001', status: 'active', harvest_year: new Date().getFullYear(),
};

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useApp();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [modal, setModal] = useState(null); // null | 'add' | {item}
  const [form, setForm] = useState(EMPTY_FORM);
  const [flavorInput, setFlavorInput] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filtered = inventory.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.origin.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFlavorInput('');
    setModal('add');
  };

  const openEdit = (item) => {
    setForm({ ...item, flavor_notes: [...item.flavor_notes] });
    setFlavorInput('');
    setModal(item);
  };

  const handleSave = () => {
    const data = {
      ...form,
      green_stock_kg: Number(form.green_stock_kg),
      roasted_stock_kg: Number(form.roasted_stock_kg),
      reorder_threshold_kg: Number(form.reorder_threshold_kg),
      cost_per_kg: Number(form.cost_per_kg),
      sell_price_per_kg: Number(form.sell_price_per_kg),
      harvest_year: Number(form.harvest_year),
    };
    // Auto-set status based on stock
    if (data.green_stock_kg === 0) data.status = 'out_of_stock';
    else if (data.green_stock_kg <= data.reorder_threshold_kg) data.status = 'low_stock';
    else data.status = 'active';

    if (modal === 'add') {
      addInventoryItem(data);
    } else {
      updateInventoryItem(modal.id, data);
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    deleteInventoryItem(id);
    setDeleteConfirm(null);
  };

  const addFlavor = () => {
    if (flavorInput.trim() && !form.flavor_notes.includes(flavorInput.trim())) {
      setForm(f => ({ ...f, flavor_notes: [...f.flavor_notes, flavorInput.trim()] }));
      setFlavorInput('');
    }
  };

  const removeFlavor = (note) => {
    setForm(f => ({ ...f, flavor_notes: f.flavor_notes.filter(n => n !== note) }));
  };

  const alertItems = inventory.filter(i => i.status !== 'active');

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Inventory</h1>
        <p className="page-subtitle">Green bean stock, roasted inventory, and supplier tracking</p>
      </div>

      {/* Alerts */}
      {alertItems.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {alertItems.map(item => (
            <div key={item.id} className={`alert-banner ${item.status === 'out_of_stock' ? 'danger' : 'warning'}`}>
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong>{item.name}</strong>:{' '}
                {item.status === 'out_of_stock' ? 'Out of stock' : `${item.green_stock_kg}kg remaining (threshold: ${item.reorder_threshold_kg}kg)`}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar">
          <Search size={13} />
          <input
            placeholder="Search by name or origin..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', padding: '8px 12px' }}
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
        <button className="btn btn-primary" onClick={openAdd} style={{ marginLeft: 'auto' }}>
          <Plus size={14} /> Add Coffee
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Coffee</th>
                <th>Origin / Process</th>
                <th>Roast</th>
                <th>Green Stock</th>
                <th>Roasted</th>
                <th>Cost/kg</th>
                <th>Sell/kg</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><Package /></div>
                      <div>No items found</div>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    <div className="td-primary">{item.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{item.id}</div>
                  </td>
                  <td>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{item.origin} · {item.region}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.process}</div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.roast_level}</td>
                  <td>
                    <span className="font-mono" style={{
                      color: item.status === 'out_of_stock' ? 'var(--red)' : item.status === 'low_stock' ? 'var(--yellow)' : 'var(--text-primary)',
                      fontWeight: 500,
                    }}>
                      {item.green_stock_kg}kg
                    </span>
                  </td>
                  <td className="font-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {item.roasted_stock_kg}kg
                  </td>
                  <td className="font-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    ${item.cost_per_kg.toFixed(2)}
                  </td>
                  <td className="font-mono" style={{ fontSize: 12, color: 'var(--accent-light)' }}>
                    ${item.sell_price_per_kg.toFixed(2)}
                  </td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-icon btn-sm" onClick={() => openEdit(item)} title="Edit">
                        <Edit2 size={12} />
                      </button>
                      <button className="btn btn-icon btn-sm" onClick={() => setDeleteConfirm(item)} title="Delete"
                        style={{ color: 'var(--red)' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal !== null && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{modal === 'add' ? 'Add New Coffee' : `Edit — ${modal.name}`}</span>
              <button className="btn btn-icon" onClick={() => setModal(null)}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Coffee Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Origin *</label>
                  <input className="form-input" value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Region</label>
                  <input className="form-input" value={form.region} onChange={e => setForm(f => ({ ...f, region: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Altitude</label>
                  <input className="form-input" value={form.altitude} onChange={e => setForm(f => ({ ...f, altitude: e.target.value }))} placeholder="e.g. 1800–2200m" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Roast Level</label>
                  <select className="form-select" value={form.roast_level} onChange={e => setForm(f => ({ ...f, roast_level: e.target.value }))}>
                    {ROAST_LEVELS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Process</label>
                  <select className="form-select" value={form.process} onChange={e => setForm(f => ({ ...f, process: e.target.value }))}>
                    {PROCESSES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Green Stock (kg)</label>
                  <input className="form-input" type="number" value={form.green_stock_kg} onChange={e => setForm(f => ({ ...f, green_stock_kg: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Roasted Stock (kg)</label>
                  <input className="form-input" type="number" value={form.roasted_stock_kg} onChange={e => setForm(f => ({ ...f, roasted_stock_kg: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Cost per kg ($)</label>
                  <input className="form-input" type="number" step="0.01" value={form.cost_per_kg} onChange={e => setForm(f => ({ ...f, cost_per_kg: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sell price per kg ($)</label>
                  <input className="form-input" type="number" step="0.01" value={form.sell_price_per_kg} onChange={e => setForm(f => ({ ...f, sell_price_per_kg: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reorder Threshold (kg)</label>
                <input className="form-input" type="number" value={form.reorder_threshold_kg} onChange={e => setForm(f => ({ ...f, reorder_threshold_kg: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Flavor Notes</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  {form.flavor_notes.map(note => (
                    <span key={note} className="flavor-tag" style={{ cursor: 'pointer' }} onClick={() => removeFlavor(note)}>
                      {note} <X size={9} style={{ display: 'inline', verticalAlign: 'middle' }} />
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    placeholder="Add a flavor note..."
                    value={flavorInput}
                    onChange={e => setFlavorInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addFlavor()}
                  />
                  <button className="btn btn-secondary btn-sm" onClick={addFlavor}>Add</button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>
                {modal === 'add' ? 'Add Coffee' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <span className="modal-title">Confirm Delete</span>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)' }}>
                Are you sure you want to remove <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong>?
                This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
