import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { applicationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────
   Page labels for topbar breadcrumb
───────────────────────────────────────── */
const PAGE_META = {
  '/home':             { label: 'Accueil' },
  '/colocs':           { label: 'Logements' },
  '/my-coloc':         { label: 'Mon Logement' },
  '/space':            { label: 'Mon Espace' },
  '/tasks':            { label: 'Tâches' },
  '/calendar':         { label: 'Calendrier' },
  '/budget':           { label: 'Budget' },
  '/messages':         { label: 'Messages' },
  '/chatbot':          { label: 'Assistant IA' },
  '/publish-annonce':  { label: 'Publier' },
  '/admin':            { label: 'Administration' },
};

/* ─────────────────────────────────────────
   APP LAYOUT — top navbar + content area
───────────────────────────────────────── */
export default function AppLayout({ children }) {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPending = () => {
      if (!user) return;
      applicationAPI.pendingCount()
        .then(r => setPendingCount(r.data?.count || 0))
        .catch(() => {});
    };
    fetchPending();
    const interval = setInterval(fetchPending, 30000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'transparent' }}>
      <Navbar pendingCount={pendingCount}/>
      <main style={{ flex:1, overflow:'auto' }}>
        {children}
      </main>
    </div>
  );
}

/* ─────────────────────────────────────────
   TOPBAR — polished page-level header
───────────────────────────────────────── */
export function Topbar({ title, subtitle, actions, breadcrumb }) {
  const location = useLocation();
  const pageMeta = PAGE_META[location.pathname];

  return (
    <div style={{ padding:'26px 30px 0', marginBottom:24 }}>
      {/* Breadcrumb row */}
      {(breadcrumb || pageMeta) && (
        <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:10 }}>
          <span style={{ fontSize:10, color:'rgba(147,197,253,0.35)', fontWeight:600 }}>BINOMI</span>
          <svg width="10" height="10" fill="none" stroke="rgba(96,165,250,0.30)" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
          <span style={{ fontSize:10, color:'rgba(147,197,253,0.55)', fontWeight:700, textTransform:'uppercase', letterSpacing:'.06em' }}>
            {breadcrumb || pageMeta?.label}
          </span>
        </div>
      )}

      {/* Main row */}
      <div style={{
        display:'flex', alignItems:'flex-start',
        justifyContent:'space-between', gap:16, flexWrap:'wrap',
      }}>
        <div>
          <h1 style={{
            fontSize:24, fontWeight:900, color:'#EFF6FF',
            fontFamily:"'Playfair Display',serif", letterSpacing:'-0.4px',
            lineHeight:1.2,
            background:'linear-gradient(135deg,#EFF6FF 60%,rgba(147,197,253,0.70) 100%)',
            WebkitBackgroundClip:'text',
            WebkitTextFillColor:'transparent',
          }}>
            {title}
          </h1>
          {subtitle && (
            <div style={{ fontSize:13, color:'rgba(147,197,253,0.60)', marginTop:5, fontWeight:500, display:'flex', alignItems:'center', gap:6 }}>
              {subtitle}
            </div>
          )}
        </div>

        {actions && (
          <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', paddingTop:2 }}>
            {actions}
          </div>
        )}
      </div>

      {/* Gradient separator */}
      <div style={{ height:1, background:'linear-gradient(90deg,rgba(59,130,246,0.20),rgba(34,211,238,0.10),transparent)', marginTop:20 }}/>
    </div>
  );
}
