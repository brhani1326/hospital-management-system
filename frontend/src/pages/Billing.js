import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getBills, createBill, markBillPaid, deleteBill, getPatients, getDoctors } from '../services/api';

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', consultationFee: '', medicineCost: '', testCharges: '' });
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [b, p, d] = await Promise.all([getBills(), getPatients(), getDoctors()]);
      setBills(b.data);
      setPatients(p.data);
      setDoctors(d.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const total = (Number(form.consultationFee) || 0)
              + (Number(form.medicineCost) || 0)
              + (Number(form.testCharges) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createBill({
        patientId: Number(form.patientId),
        doctorId: form.doctorId ? Number(form.doctorId) : null,
        consultationFee: Number(form.consultationFee) || 0,
        medicineCost: Number(form.medicineCost) || 0,
        testCharges: Number(form.testCharges) || 0,
      });
      toast.success('Bill generated!');
      setShowModal(false);
      setForm({ patientId: '', doctorId: '', consultationFee: '', medicineCost: '', testCharges: '' });
      fetchAll();
    } catch {
      toast.error('Failed to generate bill');
    }
  };

  const handlePay = async (id) => {
    try {
      await markBillPaid(id);
      toast.success('Marked as Paid ✅');
      fetchAll();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bill?')) return;
    try {
      await deleteBill(id);
      toast.success('Bill deleted');
      fetchAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  const totalRevenue = bills
    .filter(b => b.paymentStatus === 'PAID')
    .reduce((s, b) => s + (b.totalAmount || 0), 0);
  const totalPending = bills
    .filter(b => b.paymentStatus === 'PENDING')
    .reduce((s, b) => s + (b.totalAmount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1>🧾 Billing</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Generate Bill</button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #10b981', padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>₹{totalRevenue.toFixed(2)}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Total Revenue (Paid)</div>
        </div>
        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #f59e0b', padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f59e0b' }}>₹{totalPending.toFixed(2)}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Pending Amount</div>
        </div>
        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #2563eb', padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb' }}>{bills.length}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Total Bills</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div className="empty-state">Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Patient</th><th>Doctor</th><th>Consult</th>
                <th>Medicine</th><th>Tests</th><th>Total</th><th>Date</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.length === 0 ? (
                <tr><td colSpan={10}><div className="empty-state">No bills found. Click "+ Generate Bill".</div></td></tr>
              ) : bills.map((b, i) => (
                <tr key={b.id}>
                  <td>{i + 1}</td>
                  <td><strong>{b.patient?.name}</strong></td>
                  <td>{b.doctor ? `Dr. ${b.doctor.name}` : '-'}</td>
                  <td>₹{b.consultationFee || 0}</td>
                  <td>₹{b.medicineCost || 0}</td>
                  <td>₹{b.testCharges || 0}</td>
                  <td><strong>₹{b.totalAmount?.toFixed(2)}</strong></td>
                  <td>{b.billDate}</td>
                  <td>
                    {b.paymentStatus === 'PAID'
                      ? <span className="badge badge-success">Paid</span>
                      : <span className="badge badge-warning">Pending</span>}
                  </td>
                  <td>
                    <div className="actions">
                      {b.paymentStatus === 'PENDING' && (
                        <button className="btn btn-success btn-sm" onClick={() => handlePay(b.id)}>✅ Pay</button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>🧾 Generate Bill</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Patient *</label>
                <select value={form.patientId} onChange={e => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Select Doctor (optional)</label>
                <select value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })}>
                  <option value="">-- Select Doctor --</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.name} — {d.specialization}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Consultation Fee (₹)</label>
                  <input type="number" value={form.consultationFee} onChange={e => setForm({ ...form, consultationFee: e.target.value })} placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Medicine Cost (₹)</label>
                  <input type="number" value={form.medicineCost} onChange={e => setForm({ ...form, medicineCost: e.target.value })} placeholder="0.00" />
                </div>
              </div>
              <div className="form-group">
                <label>Test / Lab Charges (₹)</label>
                <input type="number" value={form.testCharges} onChange={e => setForm({ ...form, testCharges: e.target.value })} placeholder="0.00" />
              </div>
              <div style={{
                background: '#f0fdf4', border: '2px solid #10b981',
                borderRadius: 10, padding: 16, textAlign: 'center', marginBottom: 16
              }}>
                <div style={{ fontSize: 13, color: '#64748b' }}>Total Amount</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#10b981' }}>₹{total.toFixed(2)}</div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" style={{ background: '#e2e8f0' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
