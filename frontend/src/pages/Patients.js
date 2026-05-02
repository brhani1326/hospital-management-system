import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getPatients, createPatient, updatePatient, deletePatient } from '../services/api';

const emptyForm = { name: '', age: '', gender: '', phone: '', email: '', address: '', bloodGroup: '' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    try {
      const res = await getPatients();
      setPatients(res.data);
      setFiltered(res.data);
    } catch {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPatients(); }, []);

  useEffect(() => {
    setFiltered(patients.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.phone && p.phone.includes(search))
    ));
  }, [search, patients]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setShowModal(true); };
  const openEdit = (p) => { setForm({ ...p, age: p.age?.toString() }); setEditId(p.id); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updatePatient(editId, { ...form, age: Number(form.age) });
        toast.success('Patient updated!');
      } else {
        await createPatient({ ...form, age: Number(form.age) });
        toast.success('Patient registered!');
      }
      setShowModal(false);
      fetchPatients();
    } catch {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await deletePatient(id);
      toast.success('Patient deleted');
      fetchPatients();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🧑‍⚕️ Patients</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            className="search-bar"
            placeholder="🔍 Search by name or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Patient</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div className="empty-state">Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Age</th><th>Gender</th>
                <th>Phone</th><th>Blood Group</th><th>Registered</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state">No patients found. Click "+ Add Patient" to register.</div></td></tr>
              ) : filtered.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.age}</td>
                  <td>
                    <span className={`badge ${p.gender === 'Male' ? 'badge-info' : 'badge-warning'}`}>
                      {p.gender}
                    </span>
                  </td>
                  <td>{p.phone}</td>
                  <td><span className="badge badge-danger">{p.bloodGroup}</span></td>
                  <td>{p.registeredDate}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑️ Delete</button>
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
            <h2>{editId ? '✏️ Edit Patient' : '➕ Register Patient'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Patient full name" />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required placeholder="Age" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select Gender</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" style={{ background: '#e2e8f0' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Register'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
