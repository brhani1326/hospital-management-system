import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getDoctors, createDoctor, updateDoctor, deleteDoctor } from '../services/api';

const emptyForm = { name: '', specialization: '', phone: '', email: '', qualification: '', experience: '', availableDays: '', availableTime: '' };

const specializations = [
  'Cardiology','Neurology','Orthopedics','Pediatrics','Dermatology',
  'General Medicine','ENT','Ophthalmology','Gynecology','Psychiatry'
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    try {
      const res = await getDoctors();
      setDoctors(res.data);
      setFiltered(res.data);
    } catch {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  useEffect(() => {
    setFiltered(doctors.filter(d =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.specialization && d.specialization.toLowerCase().includes(search.toLowerCase()))
    ));
  }, [search, doctors]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setShowModal(true); };
  const openEdit = (d) => { setForm({ ...d, experience: d.experience?.toString() }); setEditId(d.id); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, experience: Number(form.experience) };
      if (editId) {
        await updateDoctor(editId, payload);
        toast.success('Doctor updated!');
      } else {
        await createDoctor(payload);
        toast.success('Doctor added!');
      }
      setShowModal(false);
      fetchDoctors();
    } catch {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try {
      await deleteDoctor(id);
      toast.success('Doctor deleted');
      fetchDoctors();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>👨‍⚕️ Doctors</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            className="search-bar"
            placeholder="🔍 Search by name or specialization..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-success" onClick={openAdd}>+ Add Doctor</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div className="empty-state">Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Specialization</th><th>Qualification</th>
                <th>Experience</th><th>Phone</th><th>Available Days</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state">No doctors found. Click "+ Add Doctor".</div></td></tr>
              ) : filtered.map((d, i) => (
                <tr key={d.id}>
                  <td>{i + 1}</td>
                  <td><strong>Dr. {d.name}</strong></td>
                  <td><span className="badge badge-info">{d.specialization}</span></td>
                  <td>{d.qualification}</td>
                  <td>{d.experience} yrs</td>
                  <td>{d.phone}</td>
                  <td>{d.availableDays}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(d)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>🗑️ Delete</button>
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
            <h2>{editId ? '✏️ Edit Doctor' : '➕ Add Doctor'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Doctor name" />
                </div>
                <div className="form-group">
                  <label>Specialization *</label>
                  <select value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} required>
                    <option value="">Select Specialization</option>
                    {specializations.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Qualification</label>
                  <input value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} placeholder="e.g. MBBS, MD" />
                </div>
                <div className="form-group">
                  <label>Experience (years)</label>
                  <input type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} placeholder="Years of experience" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Available Days</label>
                  <input value={form.availableDays} onChange={e => setForm({ ...form, availableDays: e.target.value })} placeholder="e.g. Mon,Tue,Wed" />
                </div>
                <div className="form-group">
                  <label>Available Time</label>
                  <input value={form.availableTime} onChange={e => setForm({ ...form, availableTime: e.target.value })} placeholder="e.g. 09:00-17:00" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" style={{ background: '#e2e8f0' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-success">{editId ? 'Update' : 'Add Doctor'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
