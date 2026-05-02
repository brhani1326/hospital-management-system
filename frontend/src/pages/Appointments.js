import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  getAppointments, createAppointment, updateAppointmentStatus,
  deleteAppointment, getPatients, getDoctors
} from '../services/api';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchAll = async () => {
    try {
      const [a, p, d] = await Promise.all([getAppointments(), getPatients(), getDoctors()]);
      setAppointments(a.data);
      setPatients(p.data);
      setDoctors(d.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAppointment({
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        reason: form.reason,
      });
      toast.success('Appointment booked!');
      setShowModal(false);
      setForm({ patientId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });
      fetchAll();
    } catch {
      toast.error('Failed to book appointment');
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await updateAppointmentStatus(id, status);
      toast.success(`Status updated to ${status}`);
      fetchAll();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      await deleteAppointment(id);
      toast.success('Deleted');
      fetchAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  const displayed = filterStatus === 'ALL'
    ? appointments
    : appointments.filter(a => a.status === filterStatus);

  const statusBadge = (s) => {
    if (s === 'SCHEDULED') return <span className="badge badge-info">Scheduled</span>;
    if (s === 'COMPLETED') return <span className="badge badge-success">Completed</span>;
    return <span className="badge badge-danger">Cancelled</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h1>📅 Appointments</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select
            className="search-bar"
            style={{ width: 160 }}
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Book Appointment</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div className="empty-state">Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Patient</th><th>Doctor</th><th>Date</th>
                <th>Time</th><th>Reason</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state">No appointments found.</div></td></tr>
              ) : displayed.map((a, i) => (
                <tr key={a.id}>
                  <td>{i + 1}</td>
                  <td><strong>{a.patient?.name}</strong></td>
                  <td>
                    Dr. {a.doctor?.name}<br />
                    <small style={{ color: '#64748b' }}>{a.doctor?.specialization}</small>
                  </td>
                  <td>{a.appointmentDate}</td>
                  <td>{a.appointmentTime}</td>
                  <td>{a.reason || '-'}</td>
                  <td>{statusBadge(a.status)}</td>
                  <td>
                    <div className="actions" style={{ flexWrap: 'wrap' }}>
                      {a.status === 'SCHEDULED' && (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => handleStatus(a.id, 'COMPLETED')}>✅ Done</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleStatus(a.id, 'CANCELLED')}>❌ Cancel</button>
                        </>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>🗑️</button>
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
            <h2>📅 Book Appointment</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Patient *</label>
                <select value={form.patientId} onChange={e => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Age: {p.age})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Select Doctor *</label>
                <select value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })} required>
                  <option value="">-- Select Doctor --</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>Dr. {d.name} — {d.specialization}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Appointment Date *</label>
                  <input type="date" value={form.appointmentDate} onChange={e => setForm({ ...form, appointmentDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Appointment Time *</label>
                  <input type="time" value={form.appointmentTime} onChange={e => setForm({ ...form, appointmentTime: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Reason / Symptoms</label>
                <input value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Reason for visit" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" style={{ background: '#e2e8f0' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
