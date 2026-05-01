import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Flame, CheckCircle, XCircle, Clock } from 'lucide-react';

const STATUS_OPTIONS = ['scheduled', 'in_progress', 'complete', 'cancelled'];
const STAFF = ['Carmen Delgado', 'David Kim', 'Amara Osei'];

function StatusBadge({ status }) {
  const map = { scheduled: 'badge-accent', in_progress: 'badge-yellow', complete: 'badge-green', cancelled: 'badge-red' };
  return <span className={`badge ${map[status] || 'badge-muted'}`}>{status.replace('_', ' ')}</span>;
}

function RoastCard({ batch, onComplete, onCancel, onEdit }) {
  const isComplete = batch.status === 'complete';
  const isCancelled = batch.status === 'cancelled';

  return (
    <div className="card" style={{
      opacity: isCancelled ? 0.6 : 1,
      borderColor: isComplete ? 'rgba(106,170,114,0.2)' : undefined,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            {batch.coffee_name}
          </div>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: 2 }}>{batch.id}</div>
        </div>
        <StatusBadge status={batch.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginBottom: 12, fontSize: 12 }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Date & Time</div>
          <div style={{ color: 'var(--text-secondary)' }}>{batch.scheduled_date} at {batch.scheduled_time}</div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Roaster</div>
          <div style={{ color: 'var(--text-secondary)' }}>{batch.roaster_name}</div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Green Input</div>
          <div className="font-mono" style={{ color: 'var(--text-primary)' }}>{batch.green_kg}kg</div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Expected Yield</div>
          <div className="font-mono" style={{ color: 'var(--accent-light)' }}>~{batch.expected_roasted_kg}kg</div>
        </div>
        {batch.actual_roasted_kg !== null && (
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Actual Yield</div>
            <div className="font-mono" style={{ color: 'var(--green)' }}>{batch.actual_roasted_kg}kg</div>
          </div>
        )}
        {batch.linked_order && (
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>Linked Order</div>
            <div className="font-mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{batch.linked_order}</div>
          </div>
        )}
      </div>

      {batch.roast_profile && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-3)', padding: '6px 10px', borderRadius: 4, marginBottom: 10, borderLeft: '2px solid var(--border-light)' }}>
          {batch.roast_profile}
        </div>
      )}

      {batch.notes && (
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 10, fontStyle: 'italic' }}>
          "{batch.notes}"
        </div>
      )}

      {!isComplete && !isCancelled && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn btn-sm btn-secondary" onClick={() => onEdit(batch)} style={{ flex: 1 }}>Edit</button>
          <button className="btn btn-sm btn-secondary" onClick={() => onCancel(batch.id)} style={{ color: 'var(--red)' }}>
            <XCircle size={12} /> Cancel
          </button>
          <button className="btn btn-sm btn-primary" onClick={() => onComplete(batch)} style={{ flex: 1 }}>
            <CheckCircle size={12} /> Complete
          </button>
        </div>
      )}
    </div>
  );
}

export default function Production() {
  const { production, inventory, addProduction, updateProduction } = useApp();
  const [filterDate, setFilterDate] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [completeModal, setCompleteModal] = useState(null);
  const [actualYield, setActualYield] = useState('');
  const [editModal, setEditModal] = useState(null);

  const [form, setForm] = useState({
    inventory_id: '', coffee_name: '', scheduled_date: '',
    scheduled_time: '08:00', roaster_name: STAFF[0], green_kg: '',
    batch_size: 'Full drum', roast_profile: '', linked_order: '',
    notes: '', status: 'scheduled', actual_roasted_kg: null,
  });

  const uniqueDates = [...new Set(production.map(p => p.scheduled_date))].sort().reverse();

  const filtered = production.filter(p => {
    const matchDate = filterDate === 'all' || p.scheduled_date === filterDate;
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchDate && matchStatus;
  });

  // Group by date
  const grouped = filtered.reduce((acc, batch) => {
    if (!acc[batch.scheduled_date]) acc[batch.scheduled_date] = [];
    acc[batch.scheduled_date].push(batch);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort().reverse();

  const handleAdd = () => {
    const inv = inventory.find(i => i.id === form.inventory_id);
    const expected = Math.round(Number(form.green_kg) * 0.84 * 10) / 10;
    addProduction({
      ...form,
      coffee_name: inv?.name || form.coffee_name,
      roaster_id: 'STAFF-001',
      green_kg: Number(form.green_kg),
      expected_roasted_kg: expected,
    });
    setShowAdd(false);
  };

  const handleComplete = () => {
    updateProduction(completeModal.id, {
      status: 'complete',
      actual_roasted_kg: Number(actualYield),
    });
    setCompleteModal(null);
    setActualYield('');
  };

  const handleCancel = (id) => {
    updateProduction(id, { status: 'cancelled' });
  };

  const scheduledToday = production.filter(p => p.status === 'scheduled').length;
  const completedThisWeek = production.filter(p => p.status === 'complete').length;
  const totalGreenScheduled = production.filter(p => p.status === 'scheduled')
    .reduce((s, p) => s + p.green_kg, 0);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Production</h1>
        <p className="page-subtitle">Roast scheduling, batch tracking, and yield records</p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Scheduled Batches', value: scheduledToday, sub: 'awaiting roast' },
          { label: 'Completed', value: completedThisWeek, sub: 'all time in system' },
          { label: 'Green Queued', value: `${totalGreenScheduled}kg`, sub: 'across scheduled batches' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterDate} onChange={e => setFilterDate(e.target.value)}>
          <option value="all">All Dates</option>
          {uniqueDates.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', padding: '8px 12px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)} style={{ marginLeft: 'auto' }}>
          <Plus size={14} /> Schedule Roast
        </button>
      </div>

      {sortedDates.length === 0 && (
        <div className="card"><div className="empty-state"><Flame /><div>No production batches</div></div></div>
      )}

      {sortedDates.map(date => (
        <div key={date} style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{grouped[date].length} batch{grouped[date].length !== 1 ? 'es' : ''}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {grouped[date].sort((a, b) => a.scheduled_time.localeCompare(b.scheduled_time)).map(batch => (
              <RoastCard
                key={batch.id}
                batch={batch}
                onComplete={(b) => { setCompleteModal(b); setActualYield(String(b.expected_roasted_kg)); }}
                onCancel={handleCancel}
                onEdit={setEditModal}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Add modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Schedule Roast Batch</span>
              <button className="btn btn-icon" onClick={() => setShowAdd(false)}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Coffee *</label>
                <select className="form-select" value={form.inventory_id} onChange={e => setForm(f => ({ ...f, inventory_id: e.target.value }))}>
                  <option value="">Select coffee...</option>
                  {inventory.filter(i => i.green_stock_kg > 0).map(i => (
                    <option key={i.id} value={i.id}>{i.name} ({i.green_stock_kg}kg available)</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input className="form-input" type="date" value={form.scheduled_date} onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input className="form-input" type="time" value={form.scheduled_time} onChange={e => setForm(f => ({ ...f, scheduled_time: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Roaster</label>
                  <select className="form-select" value={form.roaster_name} onChange={e => setForm(f => ({ ...f, roaster_name: e.target.value }))}>
                    {STAFF.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Green Input (kg) *</label>
                  <input className="form-input" type="number" value={form.green_kg} onChange={e => setForm(f => ({ ...f, green_kg: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Batch Size</label>
                  <select className="form-select" value={form.batch_size} onChange={e => setForm(f => ({ ...f, batch_size: e.target.value }))}>
                    <option>Full drum</option>
                    <option>Half drum</option>
                    <option>Sample roast</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Linked Order</label>
                  <input className="form-input" placeholder="ORD-2024-####" value={form.linked_order} onChange={e => setForm(f => ({ ...f, linked_order: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Roast Profile Notes</label>
                <input className="form-input" placeholder="e.g. Light — 11:30 min | First crack at 8:45" value={form.roast_profile} onChange={e => setForm(f => ({ ...f, roast_profile: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Additional Notes</label>
                <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              {form.green_kg && (
                <div style={{ background: 'var(--accent-dim)', border: '1px solid rgba(200,120,58,0.2)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 12, color: 'var(--accent-light)' }}>
                  <Flame size={12} style={{ display: 'inline', marginRight: 6 }} />
                  Estimated yield: ~{Math.round(Number(form.green_kg) * 0.84 * 10) / 10}kg (84% conversion)
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={!form.inventory_id || !form.scheduled_date || !form.green_kg}>
                Schedule Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete modal */}
      {completeModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setCompleteModal(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <span className="modal-title">Complete Roast</span>
              <button className="btn btn-icon" onClick={() => setCompleteModal(null)}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: 13 }}>
                Recording completion for <strong style={{ color: 'var(--text-primary)' }}>{completeModal.coffee_name}</strong>.
                Enter the actual roasted yield.
              </p>
              <div className="form-group">
                <label className="form-label">Actual Roasted Yield (kg)</label>
                <input className="form-input" type="number" step="0.1" value={actualYield} onChange={e => setActualYield(e.target.value)} autoFocus />
              </div>
              {actualYield && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Conversion rate: {Math.round((Number(actualYield) / completeModal.green_kg) * 1000) / 10}%
                  {' '}(expected ~84%)
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setCompleteModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleComplete} disabled={!actualYield}>
                <CheckCircle size={13} /> Mark Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
