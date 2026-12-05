import React from 'react';
import { User, GraduationCap, Stethoscope, LogOut } from 'lucide-react';

export default function RoleGate({ role, setRole }) {
  const roles = [
    {
      id: 'citizen',
      label: 'Citizen & Elderly',
      sub: 'Daily Care · Voice · Diet · 108 SOS',
      icon: User
    },
    {
      id: 'student',
      label: 'Medical Student',
      sub: 'Pending Cases · Doubt AI · Rounds',
      icon: GraduationCap
    },
    {
      id: 'doctor',
      label: 'Doctor (PHC / MBBS)',
      sub: 'Approve Cases · ASHA Sync · Scanner',
      icon: Stethoscope
    }
  ];

  return (
    <div className="main-wrapper" style={{ paddingBottom: '0.5rem' }}>
      <div
        className="bento-card"
        style={{
          padding: '0.9rem 1.2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase' }}>
            Active Workspace:
          </span>
          {roles.map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                className={active ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Icon size={15} />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <span>
            {roles.find((r) => r.id === role)?.sub}
          </span>
          <button
            onClick={() => setRole('citizen')}
            className="btn-pill-ghost"
            style={{ padding: '0.35rem 0.7rem', fontSize: '0.74rem' }}
            title="Reset to Citizen View"
          >
            <LogOut size={13} /> Switch
          </button>
        </div>
      </div>
    </div>
  );
}