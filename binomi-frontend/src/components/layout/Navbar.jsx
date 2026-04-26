import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import NotificationBell from '../notifications/NotificationBell';

/* ── SVG icon set ── */
const IC = {
  grid:     <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  home:     <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/></svg>,
  users:    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></svg>,
  check:    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  calendar: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  wallet:   <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 13a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/><path d="M2 10h20"/></svg>,
  chat:     <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  bot:      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 15v2"/><path d="M16 15v2"/></svg>,
  logout:   <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  shield:   <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  chevron:  <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>,
  post:     <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  key:      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3"/></svg>,
  user:     <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/></svg>,
  menu:     <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  close:    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  star:     <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  settings: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
};

const NAV_USER = [
  { key: '/home',     icon: 'grid',     label: 'Accueil'      },
  { key: '/colocs',   icon: 'home',     label: 'Logements'    },
  { key: '/my-coloc', icon: 'post',     label: 'Mon Logement' },
  { key: '/space',    icon: 'key',      label: 'Mon Espace'   },
];

const NAV_SPACE = [
  { key: '/space',    icon: 'key',      label: 'Mon Espace'   },
  { key: '/tasks',    icon: 'check',    label: 'Tâches'       },
  { key: '/calendar', icon: 'calendar', label: 'Calendrier'   },
  { key: '/budget',   icon: 'wallet',   label: 'Budget'       },
  { key: '/messages', icon: 'chat',     label: 'Messages'     },
];

const NAV_ADMIN = [
  { key: '/admin', icon: 'grid', label: 'Dashboard' },
];

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const resolveAvatar = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${BASE_URL}/uploads/${url}`;
};

/* ── Logo ── */
function NavLogo() {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate('/home')} style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0, marginRight:28, cursor:'pointer', userSelect:'none' }}>
      <div style={{ position:'relative', width:36, height:36, flexShrink:0 }}>
        {/* Outer glow ring */}
        <div style={{
          position:'absolute', inset:-2, borderRadius:13,
          background:'linear-gradient(135deg,rgba(59,130,246,0.5),rgba(34,211,238,0.5))',
          filter:'blur(6px)', opacity:0.6,
        }}/>
        <div style={{
          position:'relative', width:36, height:36, borderRadius:11,
          background:'linear-gradient(135deg,#1D4ED8,#0891B2)',
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:'0 4px 16px rgba(34,211,238,0.30), inset 0 1px 0 rgba(255,255,255,0.15)',
        }}>
          {/* B monogram */}
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4 3h6a3 3 0 0 1 0 6H4V3z" fill="white" fillOpacity=".9"/>
            <path d="M4 9h7a3.5 3.5 0 0 1 0 7H4V9z" fill="white"/>
          </svg>
        </div>
      </div>
      <span style={{ fontSize:19, fontWeight:900, letterSpacing:'-0.03em', fontFamily:"'Playfair Display',serif", color:'#EFF6FF' }}>
        Binom<span style={{ background:'linear-gradient(135deg,#60A5FA,#22D3EE)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>i</span>
      </span>
    </div>
  );
}

/* ── Dropdown menu item ── */
function DropItem({ icon, label, onClick, badge, danger, sub }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display:'flex', alignItems:'center', gap:9, padding:'9px 11px',
        borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:500,
        color: danger ? '#F87171' : hov ? '#EFF6FF' : 'rgba(147,197,253,0.75)',
        background: hov ? (danger ? 'rgba(239,68,68,0.10)' : 'rgba(255,255,255,0.05)') : 'transparent',
        transition:'all .15s', userSelect:'none',
      }}>
      <span style={{ color: danger ? '#F87171' : hov ? '#60A5FA' : 'rgba(147,197,253,0.50)', flexShrink:0, transition:'color .15s' }}>
        {IC[icon]}
      </span>
      <span style={{ flex:1 }}>{label}</span>
      {sub  && <span style={{ fontSize:10, color:'rgba(147,197,253,0.35)', fontWeight:400 }}>{sub}</span>}
      {badge && (
        <span style={{ fontSize:9, background:'linear-gradient(135deg,rgba(34,211,238,0.20),rgba(59,130,246,0.20))', color:'#22D3EE', border:'1px solid rgba(34,211,238,0.35)', borderRadius:5, padding:'2px 6px', fontWeight:800, letterSpacing:'.05em' }}>
          {badge}
        </span>
      )}
    </div>
  );
}

/* ── Section label in dropdown ── */
function DropSection({ label }) {
  return (
    <div style={{ padding:'7px 11px 4px', fontSize:9, fontWeight:800, color:'rgba(147,197,253,0.30)', textTransform:'uppercase', letterSpacing:'.10em' }}>
      {label}
    </div>
  );
}

/* ── User dropdown ── */
function UserDropdown({ user, isAdmin, onLogout, navigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();
  const prefPct  = user?.profileComplete || 0;
  const avatarSrc = resolveAvatar(user?.avatarUrl);
  const roleLabel = isAdmin ? 'Administrateur' : user?.role === 'STUDENT' ? 'Étudiant(e)' : 'Travailleur(se)';

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position:'relative', flexShrink:0 }}>

      {/* Trigger button */}
      <button onClick={() => setOpen(o => !o)} style={{
        display:'flex', alignItems:'center', gap:8, cursor:'pointer',
        padding:'5px 10px 5px 5px', borderRadius:13,
        border:`1px solid ${open ? 'rgba(34,211,238,0.35)' : 'rgba(255,255,255,0.10)'}`,
        background: open ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.04)',
        transition:'all .20s', outline:'none',
        boxShadow: open ? '0 4px 20px rgba(34,211,238,0.12)' : 'none',
      }}>
        {/* Avatar */}
        <div style={{
          width:32, height:32, borderRadius:'50%', flexShrink:0, overflow:'hidden',
          background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,#22D3EE44,#3B82F644)',
          border:'1.5px solid rgba(34,211,238,0.30)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:11, fontWeight:800, color:'#EFF6FF',
          boxShadow:'0 0 0 2px rgba(34,211,238,0.10)',
        }}>
          {avatarSrc
            ? <img src={avatarSrc} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
            : initials}
        </div>

        <div style={{ lineHeight:1.25, textAlign:'left' }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#EFF6FF', letterSpacing:'-.01em' }}>
            {user?.firstName} {user?.lastName}
          </div>
          <div style={{ fontSize:10, color:'rgba(34,211,238,0.70)', fontWeight:500 }}>
            {roleLabel}
          </div>
        </div>

        <span style={{ color:'rgba(147,197,253,0.40)', transition:'transform .20s', transform:open?'rotate(180deg)':'none', flexShrink:0 }}>
          {IC.chevron}
        </span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 10px)', right:0, zIndex:200,
          background:'rgba(5,12,28,0.97)', backdropFilter:'blur(40px) saturate(200%)',
          border:'1px solid rgba(255,255,255,0.08)',
          borderRadius:18, minWidth:240, padding:8,
          boxShadow:'0 28px 80px rgba(0,0,0,0.70), 0 0 0 1px rgba(34,211,238,0.06)',
          animation:'navDropIn .22s cubic-bezier(.22,1,.36,1)',
        }}>

          {/* Profile card */}
          <div style={{ padding:'12px', marginBottom:6, background:'rgba(255,255,255,0.03)', borderRadius:12, border:'1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:11, marginBottom: isAdmin ? 0 : 12 }}>
              {/* Big avatar */}
              <div style={{
                width:44, height:44, borderRadius:'50%', flexShrink:0, overflow:'hidden',
                background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,#22D3EE55,#3B82F655)',
                border:'2px solid rgba(34,211,238,0.25)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:15, fontWeight:800, color:'#EFF6FF',
                boxShadow:'0 0 0 4px rgba(34,211,238,0.06)',
              }}>
                {avatarSrc ? <img src={avatarSrc} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initials}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:700, color:'#EFF6FF', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {user?.firstName} {user?.lastName}
                </div>
                <div style={{ fontSize:11, color:'rgba(147,197,253,0.55)', marginTop:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {user?.email}
                </div>
                <div style={{ display:'inline-flex', alignItems:'center', gap:4, marginTop:4, background:'rgba(34,211,238,0.10)', border:'1px solid rgba(34,211,238,0.20)', borderRadius:6, padding:'2px 7px' }}>
                  <span style={{ width:5, height:5, borderRadius:'50%', background:'#22D3EE', boxShadow:'0 0 6px #22D3EE', display:'inline-block' }}/>
                  <span style={{ fontSize:9, fontWeight:700, color:'#22D3EE', letterSpacing:'.04em' }}>{roleLabel.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {/* Profile completeness bar */}
            {!isAdmin && (
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                  <span style={{ fontSize:10, color:'rgba(147,197,253,0.45)', fontWeight:600, letterSpacing:'.03em' }}>Complétude du profil</span>
                  <span style={{ fontSize:11, fontWeight:800, color: prefPct === 100 ? '#22D3EE' : '#60A5FA' }}>{prefPct}%</span>
                </div>
                <div style={{ height:4, background:'rgba(255,255,255,0.06)', borderRadius:99, overflow:'hidden' }}>
                  <div style={{
                    height:'100%', width:`${prefPct}%`,
                    background: prefPct === 100 ? 'linear-gradient(90deg,#10B981,#22D3EE)' : 'linear-gradient(90deg,#3B82F6,#22D3EE)',
                    borderRadius:99, transition:'width .5s ease',
                    boxShadow: prefPct === 100 ? '0 0 8px rgba(34,211,238,0.50)' : undefined,
                  }}/>
                </div>
              </div>
            )}
          </div>

          {/* Navigation section */}
          {!isAdmin && (
            <>
              <DropSection label="Navigation" />
              <DropItem icon="user"   label="Mon profil"    onClick={() => { navigate('/space'); setOpen(false); }} />
            </>
          )}
          {isAdmin && (
            <>
              <DropSection label="Administration" />
              <DropItem icon="shield" label="Dashboard admin" onClick={() => { navigate('/admin'); setOpen(false); }} />
            </>
          )}

          {/* Logout */}
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', marginTop:6, paddingTop:6 }}>
            <DropItem icon="logout" label="Se déconnecter" onClick={onLogout} danger />
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main Navbar ── */
export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const { space } = useSpace();
  const navItems  = isAdmin ? NAV_ADMIN : space ? NAV_SPACE : NAV_USER;
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (key) =>
    location.pathname === key || (key !== '/' && location.pathname.startsWith(key + '/'));

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <>
      <nav className="app-navbar">
        <NavLogo />

        {/* Desktop nav items */}
        <div style={{ display:'flex', alignItems:'center', gap:2, flex:1 }}>
          {navItems.map(item => {
            const active = isActive(item.key);
            return (
              <div key={item.key} onClick={() => navigate(item.key)} className={`nav-item${active ? ' active' : ''}`}>
                <span style={{ flexShrink:0, opacity: active ? 1 : 0.5, transition:'opacity .18s' }}>{IC[item.icon]}</span>
                {item.label}
              </div>
            );
          })}
        </div>

        {/* Right side */}
        <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>

          
          <NotificationBell />

          {/* Divider */}
          <div style={{ width:1, height:22, background:'rgba(255,255,255,0.08)', flexShrink:0 }}/>

          <UserDropdown user={user} isAdmin={isAdmin} onLogout={logout} navigate={navigate} />

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(o => !o)} className="nav-mobile-btn" style={{
            display:'none',
            background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.10)',
            borderRadius:9, padding:'7px', cursor:'pointer', color:'rgba(147,197,253,0.70)',
            alignItems:'center', justifyContent:'center',
          }}>
            {mobileOpen ? IC.close : IC.menu}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{
          position:'fixed', top:'var(--navbar-h)', left:0, right:0, zIndex:99,
          background:'rgba(4,9,22,0.97)', backdropFilter:'blur(40px)',
          borderBottom:'1px solid rgba(255,255,255,0.08)',
          padding:'8px 16px 20px',
          animation:'navDropIn .22s cubic-bezier(.22,1,.36,1)',
          boxShadow:'0 20px 60px rgba(0,0,0,0.60)',
        }}>
          {/* Mobile profile strip */}
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 4px 14px', borderBottom:'1px solid rgba(255,255,255,0.06)', marginBottom:8 }}>
            <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#22D3EE44,#3B82F644)', border:'1.5px solid rgba(34,211,238,0.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:'#EFF6FF' }}>
              {`${user?.firstName?.[0]||''}${user?.lastName?.[0]||''}`.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:'#EFF6FF' }}>{user?.firstName} {user?.lastName}</div>
              <div style={{ fontSize:10, color:'rgba(34,211,238,0.60)' }}>{user?.email}</div>
            </div>
          </div>

          {navItems.map(item => {
            const active = isActive(item.key);
            return (
              <div key={item.key} onClick={() => navigate(item.key)}
                style={{
                  display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
                  borderRadius:12, marginBottom:3,
                  background: active ? 'rgba(34,211,238,0.08)' : 'transparent',
                  border:`1px solid ${active ? 'rgba(34,211,238,0.18)' : 'transparent'}`,
                  color: active ? '#EFF6FF' : 'rgba(147,197,253,0.55)',
                  fontSize:14, fontWeight: active ? 700 : 500, cursor:'pointer',
                }}>
                <span style={{ opacity:active?1:0.50 }}>{IC[item.icon]}</span>
                {item.label}
                {active && <span style={{ marginLeft:'auto', width:6, height:6, borderRadius:'50%', background:'#22D3EE', boxShadow:'0 0 8px rgba(34,211,238,0.80)' }}/>}
              </div>
            );
          })}

          {/* Mobile logout */}
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', marginTop:8, paddingTop:8 }}>
            <div onClick={logout} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:12, color:'#F87171', fontSize:14, fontWeight:500, cursor:'pointer' }}>
              {IC.logout} Se déconnecter
            </div>
          </div>
        </div>
      )}
    </>
  );
}
