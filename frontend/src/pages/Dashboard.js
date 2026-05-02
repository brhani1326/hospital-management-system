import React, { useEffect, useState } from 'react';
import { countPatients, countDoctors, countAppointments, countBills } from '../services/api';

const StatCard = ({ icon, label, value, color }) => (
  <div style={{
    background: 'white', borderRadius: 16, padding: 24,
    display: 'flex', alignItems: 'center', gap: 20,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    borderLeft: `5px solid ${color}`,
  }}>
    <div style={{
      fontSize: 36, width: 64, height: 64,
      background: color + '18', borderRadius: 14,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{icon}</div>
    <div>
      <div style={{ fontSize: 32, fontWeight: 700, color: '#1e293b' }}>{value}</div>
      <div style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>{label}</div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, bills: 0 });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [p, d, a, b] = await Promise.all([
          countPatients(), countDoctors(), countAppointments(), countBills()
        ]);
        setStats({
          patients: p.data, doctors: d.data,
          appointments: a.data, bills: b.data
        });
      } catch (err) { /* silently fail */ }
    };
    fetchStats();
  }, []);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
          Welcome back, {user.fullName || user.username}! 👋
        </h1>
        <p style={{ color: '#64748b', marginTop: 4 }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
        <StatCard icon="🧑‍⚕️" label="Total Patients"   value={stats.patients}     color="#2563eb" />
        <StatCard icon="👨‍⚕️" label="Total Doctors"    value={stats.doctors}      color="#10b981" />
        <StatCard icon="📅"   label="Appointments"     value={stats.appointments} color="#f59e0b" />
        <StatCard icon="🧾"   label="Bills Generated"  value={stats.bills}        color="#8b5cf6" />
      </div>

      {/* Quick Links */}
      <div className="card">
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: '#1e293b' }}>⚡ Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: 'Register Patient', icon: '➕', path: '/patients', color: '#2563eb' },
            { label: 'Add Doctor',       icon: '👨‍⚕️', path: '/doctors',      color: '#10b981' },
            { label: 'Book Appointment', icon: '📅', path: '/appointments', color: '#f59e0b' },
            { label: 'Generate Bill',    icon: '🧾', path: '/billing',      color: '#8b5cf6' },
          ].map(item => (
            <a key={item.path} href={item.path} style={{ textDecoration: 'none' }}>
              <div style={{
                padding: 20, background: item.color + '10', borderRadius: 12,
                textAlign: 'center', border: `1.5px solid ${item.color}30`,
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = item.color + '20'}
              onMouseLeave={e => e.currentTarget.style.background = item.color + '10'}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.label}</div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* System Info */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #1e293b, #2563eb)', color: 'white' }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, opacity: 0.9 }}>🏥 System Information</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 14, opacity: 0.8 }}>
          <div>• <strong>System:</strong> MediCare Hospital Management</div>
          <div>• <strong>Version:</strong> 1.0.0</div>
          <div>• <strong>Backend:</strong> Spring Boot 3.2 + MySQL</div>
          <div>• <strong>Frontend:</strong> React.js 18</div>
          <div>• <strong>Auth:</strong> JWT + Spring Security</div>
          <div>• <strong>Logged in as:</strong> {user.role}</div>
        </div>
      </div>
    </div>
  );
}
