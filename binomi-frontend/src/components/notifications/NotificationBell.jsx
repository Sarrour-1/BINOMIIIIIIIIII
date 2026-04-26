import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  if (h < 24) return `Il y a ${h}h`;
  return `Il y a ${d}j`;
}

const TYPE_META = {
  CANDIDATURE:          { icon: '📩', color: '#3B82F6', nav: '/my-coloc', label: (n) => `${n.candidat} souhaite rejoindre "${n.postTitre}"` },
  CANDIDATURE_ACCEPTED: { icon: '✅', color: '#10B981', nav: '/space',    label: (n) => n.message || `Candidature acceptée pour "${n.postTitre}"` },
  CANDIDATURE_REJECTED: { icon: '❌', color: '#EF4444', nav: '/colocs',   label: (n) => n.message || `Candidature refusée pour "${n.postTitre}"` },
  POST_APPROVED:        { icon: '🎉', color: '#10B981', nav: '/my-coloc', label: (n) => n.message || `Votre annonce "${n.postTitre}" est validée !` },
  POST_REJECTED:        { icon: '⚠️', color: '#F59E0B', nav: '/my-coloc', label: (n) => n.message || `Votre annonce "${n.postTitre}" a été refusée.` },
  SPACE_CREATED:        { icon: '🔑', color: '#818CF8', nav: '/space',    label: (n) => `Code d'invitation : ${n.spaceCode} — "${n.postTitre}"` },
  TASK_ASSIGNED:        { icon: '✅', color: '#10B981', nav: '/tasks',    label: (n) => n.message },
  CALENDAR_ASSIGNED:    { icon: '📅', color: '#22D3EE', nav: '/calendar', label: (n) => n.message },
};

function Avatar({ name, color }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
      background: color ? `${color}22` : 'rgba(59,130,246,0.18)',
      border: `1.5px solid ${color || '#3B82F6'}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 800, color: color || '#60A5FA',
    }}>
      {initials}
    </div>
  );
}

export default function NotificationBell() {
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleClick = (notif) => {
    markRead(notif.id);
    setOpen(false);
    const meta = TYPE_META[notif.type] || { nav: '/' };
    if (notif.type === 'POST_APPROVED' && notif.postId) {
      navigate(`${meta.nav}?codeSetup=${notif.postId}`);
    } else {
      navigate(meta.nav);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <style>{`
        @keyframes bellRing { 0%,100%{transform:rotate(0)} 10%,30%{transform:rotate(-14deg)} 20%,40%{transform:rotate(14deg)} 50%{transform:rotate(0)} }
        @keyframes dropIn   { from{opacity:0;transform:translateY(-10px) scale(.96)} to{opacity:1;transform:none} }
        @keyframes pulse2   { 0%,100%{transform:scale(1)} 50%{transform:scale(1.20)} }
        .nitem { transition: background .15s; }
        .nitem:hover { background: rgba(59,130,246,0.10) !important; }
      `}</style>

      <button onClick={() => setOpen(o => !o)} style={{
        position: 'relative', width: 42, height: 42, borderRadius: 12,
        background: open ? 'rgba(59,130,246,0.18)' : 'rgba(3,9,18,0.60)',
        border: `1px solid ${open ? 'rgba(96,165,250,0.42)' : 'rgba(59,130,246,0.22)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', transition: 'all .2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.16)'; e.currentTarget.style.borderColor = 'rgba(96,165,250,0.38)'; }}
        onMouseLeave={e => { if (!open) { e.currentTarget.style.background = 'rgba(3,9,18,0.60)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.22)'; }}}
      >
        <svg width="18" height="18" fill="none" stroke={open ? '#60A5FA' : '#3B82F6'} strokeWidth="2" viewBox="0 0 24 24"
          style={{ animation: unreadCount > 0 ? 'bellRing 2.5s ease .5s' : 'none' }}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unreadCount > 0 && (
          <div style={{
            position: 'absolute', top: -5, right: -5, minWidth: 18, height: 18,
            borderRadius: 9, background: 'linear-gradient(135deg,#EF4444,#DC2626)',
            color: '#fff', fontSize: 10, fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 4px', border: '2px solid #030912',
            animation: 'pulse2 1.8s ease-in-out infinite',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </div>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 12px)', right: 0,
          width: 380, maxHeight: 500,
          background: 'rgba(4,10,26,0.97)',
          backdropFilter: 'blur(28px)',
          border: '1px solid rgba(59,130,246,0.24)',
          borderRadius: 20, overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(3,9,18,0.90), 0 0 0 1px rgba(59,130,246,0.12)',
          animation: 'dropIn .22s ease',
          zIndex: 1000,
        }}>
          {/* Header */}
          <div style={{ padding: '16px 18px 12px', borderBottom: '1px solid rgba(59,130,246,0.14)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#EFF6FF', fontFamily: "'Playfair Display',serif" }}>Notifications</div>
              {unreadCount > 0 && <div style={{ fontSize: 11, color: '#3B82F6', marginTop: 2 }}>{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</div>}
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(96,165,250,0.25)', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 700, color: '#60A5FA', cursor: 'pointer' }}>
                Tout lire
              </button>
            )}
          </div>

          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '44px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 14 }}>🔔</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#60A5FA', marginBottom: 6 }}>Aucune notification</div>
                <div style={{ fontSize: 12, color: '#3B82F6', lineHeight: 1.6 }}>Vos notifications apparaîtront ici.</div>
              </div>
            ) : notifications.map(notif => {
              const meta = TYPE_META[notif.type] || { icon: '🔔', color: '#3B82F6', label: (n) => n.message || 'Nouvelle notification' };
              return (
                <div key={notif.id} className="nitem" onClick={() => handleClick(notif)}
                  style={{ display: 'flex', gap: 12, padding: '13px 16px', borderBottom: '1px solid rgba(59,130,246,0.08)', cursor: 'pointer', background: notif.read ? 'transparent' : 'rgba(59,130,246,0.07)', position: 'relative' }}>
                  {!notif.read && <div style={{ position: 'absolute', top: 16, right: 14, width: 7, height: 7, borderRadius: '50%', background: '#3B82F6' }} />}
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${meta.color}18`, border: `1.5px solid ${meta.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                    {meta.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#EFF6FF', lineHeight: 1.5, marginBottom: 4 }}>
                      {meta.label(notif)}
                    </div>
                    {notif.type === 'SPACE_CREATED' && notif.spaceCode && (
                      <div style={{ display: 'inline-flex', gap: 3, marginBottom: 4 }}>
                        {notif.spaceCode.split('').map((ch, i) => (
                          <span key={i} style={{ width: 22, height: 26, background: 'rgba(129,140,248,0.18)', border: '1px solid rgba(129,140,248,0.35)', borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#818CF8' }}>{ch}</span>
                        ))}
                      </div>
                    )}
                    <div style={{ fontSize: 10, color: '#3B82F6', marginTop: 2 }}>{timeAgo(notif.createdAt || notif.appliedAt)}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {notifications.length > 0 && (
            <div onClick={() => { setOpen(false); navigate('/my-coloc'); }}
              style={{ padding: '12px', textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#60A5FA', cursor: 'pointer', borderTop: '1px solid rgba(59,130,246,0.12)', background: 'rgba(59,130,246,0.05)', transition: 'background .15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.05)'}>
              Voir toutes les demandes →
            </div>
          )}
        </div>
      )}
    </div>
  );
}
