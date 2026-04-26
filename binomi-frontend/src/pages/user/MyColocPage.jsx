import React, { useState, useEffect, useCallback } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Spinner } from '../../components/common/UI';
import { colocAPI, spaceAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const resolveImg = (url) => !url ? null : url.startsWith('http') ? url : `${BASE_URL}/uploads/${url}`;

/* ── Design tokens (aligned with app dark theme) ── */
const C = {
  cyan:       '#22D3EE',
  cyanDim:    'rgba(34,211,238,0.10)',
  cyanBrd:    'rgba(34,211,238,0.25)',
  green:      '#10B981',
  greenDim:   'rgba(16,185,129,0.10)',
  greenBrd:   'rgba(16,185,129,0.30)',
  amber:      '#F59E0B',
  amberDim:   'rgba(245,158,11,0.10)',
  amberBrd:   'rgba(245,158,11,0.28)',
  red:        '#EF4444',
  redDim:     'rgba(239,68,68,0.10)',
  redBrd:     'rgba(239,68,68,0.28)',
  violet:     '#818CF8',
  violetDim:  'rgba(129,140,248,0.10)',
  violetBrd:  'rgba(129,140,248,0.28)',
  surface:    'rgba(255,255,255,0.028)',
  surfaceHov: 'rgba(255,255,255,0.048)',
  border:     'rgba(255,255,255,0.08)',
  borderBrt:  'rgba(255,255,255,0.13)',
  ink:        '#EFF6FF',
  inkMid:     'rgba(147,197,253,0.70)',
  inkSub:     'rgba(147,197,253,0.45)',
};

const STATUS_META = {
  PENDING:  { label:'En attente', color:C.amber,  bg:C.amberDim,  brd:C.amberBrd,  icon:'clock'   },
  APPROVED: { label:'Validée',    color:C.green,  bg:C.greenDim,  brd:C.greenBrd,  icon:'check'   },
  REJECTED: { label:'Rejetée',    color:C.red,    bg:C.redDim,    brd:C.redBrd,    icon:'x'       },
  ACCEPTED: { label:'Acceptée',   color:C.green,  bg:C.greenDim,  brd:C.greenBrd,  icon:'check'   },
};

const VILLES = ['Tunis','Sfax','Sousse','Monastir','Bizerte','Nabeul','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Gabès','Djerba','Mahdia'];
const EMPTY_FORM = { titre:'', description:'', ville:'', loyer:'', superficie:'', capacite:'', nombreColoc:'', typeChambre:'Chambre', departement:'', emplacement:'' };

/* ── SVG icons ── */
const Icon = {
  clock: <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  check: <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>,
  x:     <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  pin:   <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  edit:  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>,
  key:   <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
  home:  <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  users: <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  inbox: <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>,
  star:  <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return "À l'instant";
  if (mins  < 60) return `Il y a ${mins} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  return `Il y a ${days}j`;
}

function Avatar({ name, size = 44, color = C.cyan }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: `linear-gradient(135deg,${color}99,${color}44)`,
      border: `1.5px solid ${color}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.33, fontWeight: 800, color: '#fff',
    }}>
      {initials}
    </div>
  );
}

function StatusPill({ status, small }) {
  const sm = STATUS_META[status] || STATUS_META.PENDING;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: small ? '3px 8px' : '4px 10px',
      borderRadius: 20, fontSize: small ? 9 : 10, fontWeight: 700,
      background: sm.bg, color: sm.color, border: `1px solid ${sm.brd}`,
      letterSpacing: '.03em',
    }}>
      <span style={{ color: sm.color }}>{Icon[sm.icon]}</span>
      {sm.label}
    </span>
  );
}

/* ═══════════════════════════════════════
   STAT CARD — summary row
═══════════════════════════════════════ */
function MiniStat({ label, value, color = C.cyan, icon }) {
  return (
    <div style={{
      flex: 1, background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 14, padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: `${color}14`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 10, color: C.inkSub, fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   POST CARD — rich visual card
═══════════════════════════════════════ */
function PostCard({ post, onEdit, onDelete, onSetupCode }) {
  const [hov, setHov] = useState(false);
  const sm = STATUS_META[post.status] || STATUS_META.PENDING;
  const imgSrc = resolveImg(post.imageUrl || post.imageURL);
  const pendingCount = (post.candidaturesDetails || []).filter(c => c.status === 'PENDING').length;
  const totalCount   = (post.candidaturesDetails || []).length;

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: C.surface,
        border: `1.5px solid ${hov ? C.borderBrt : C.border}`,
        borderRadius: 18, overflow: 'hidden',
        marginBottom: 12, transition: 'all .2s',
        boxShadow: hov ? '0 8px 28px rgba(0,0,0,0.20)' : 'none',
        transform: hov ? 'translateY(-2px)' : 'none',
      }}
    >
      {/* Cover image */}
      <div style={{ position: 'relative', height: 140, background: 'rgba(7,22,48,0.8)', overflow: 'hidden' }}>
        {imgSrc
          ? <img src={imgSrc} alt={post.titre} onError={e => { e.target.style.display = 'none'; }} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .3s', transform: hov ? 'scale(1.04)' : 'scale(1)' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.inkSub, gap: 6 }}>
              {Icon.home}
              <span style={{ fontSize: 10 }}>Aucune photo</span>
            </div>
        }

        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(7,22,48,0.92) 0%, rgba(7,22,48,0.40) 55%, transparent 100%)' }}/>

        {/* Status pill */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <StatusPill status={post.status} small />
        </div>

        {/* Pending badge */}
        {pendingCount > 0 && (
          <div style={{ position: 'absolute', top: 10, right: 10, background: C.red, borderRadius: 20, padding: '3px 8px', fontSize: 9, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 3 }}>
            <span>●</span> {pendingCount} en attente
          </div>
        )}

        {/* Title at bottom of image */}
        <div style={{ position: 'absolute', bottom: 10, left: 12, right: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.ink, lineHeight: 1.3, textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {post.titre}
          </div>
        </div>
      </div>

      {/* Info row */}
      <div style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: C.inkSub, fontSize: 11 }}>
            {Icon.pin} {post.ville || '—'}
          </div>
          <span style={{ color: C.border }}>·</span>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.cyan }}>
            {post.loyer > 0 ? `${post.loyer} DT/mois` : '—'}
          </div>
          {post.superficie > 0 && (
            <>
              <span style={{ color: C.border }}>·</span>
              <div style={{ fontSize: 11, color: C.inkSub }}>{post.superficie} m²</div>
            </>
          )}
        </div>

        {/* Candidatures count + key code */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {totalCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: C.cyanDim, border: `1px solid ${C.cyanBrd}`, borderRadius: 8, padding: '3px 9px', fontSize: 10, color: C.cyan, fontWeight: 600 }}>
              {Icon.users} {totalCount} candidature{totalCount > 1 ? 's' : ''}
            </div>
          )}
          {post.status === 'APPROVED' && (
            post.accessCode
              ? <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: C.violetDim, border: `1px solid ${C.violetBrd}`, borderRadius: 8, padding: '3px 9px', fontSize: 10, color: C.violet, fontWeight: 700, fontFamily: 'monospace', letterSpacing: '.1em' }}>
                  {Icon.key} {post.accessCode}
                </div>
              : <div onClick={e => { e.stopPropagation(); onSetupCode(post); }} style={{ display: 'flex', alignItems: 'center', gap: 4, background: C.amberDim, border: `1px solid ${C.amberBrd}`, borderRadius: 8, padding: '3px 9px', fontSize: 10, color: C.amber, fontWeight: 600, cursor: 'pointer' }}>
                  {Icon.key} Définir un code
                </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 6, marginTop: 12, opacity: hov ? 1 : 0.6, transition: 'opacity .18s' }}>
          <button onClick={onEdit} style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
            background: C.cyanDim, border: `1px solid ${C.cyanBrd}`,
            color: C.cyan, borderRadius: 9, padding: '7px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
          }}>
            {Icon.edit} Modifier
          </button>
          <button onClick={onDelete} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
            background: C.redDim, border: `1px solid ${C.redBrd}`,
            color: C.red, borderRadius: 9, padding: '7px 12px', fontSize: 11, cursor: 'pointer',
          }}>
            {Icon.trash}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   DEMANDE CARD
═══════════════════════════════════════ */
function DemandeCard({ demande, space, onAccept, onReject, loading }) {
  const [expanded, setExpanded] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sm = STATUS_META[demande.status] || STATUS_META.PENDING;
  const fullName = `${demande.firstName || ''} ${demande.lastName || ''}`.trim();
  const roleLabel = demande.role === 'STUDENT' ? 'Étudiant(e)' : demande.role === 'WORKER' ? 'Travailleur(se)' : demande.role || '';

  const avatarColors = { PENDING: C.amber, APPROVED: C.green, ACCEPTED: C.green, REJECTED: C.red };

  return (
    <div style={{
      background: C.surface, borderRadius: 16, overflow: 'hidden',
      marginBottom: 10, border: `1px solid ${C.border}`,
      borderLeft: `3px solid ${sm.color}`,
      transition: 'all .18s',
    }}>
      {/* Header row */}
      <div onClick={() => setExpanded(e => !e)}
        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', cursor: 'pointer' }}>
        <Avatar name={fullName} size={42} color={avatarColors[demande.status] || C.cyan} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.ink }}>{fullName}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            {roleLabel && <span style={{ fontSize: 10, color: C.inkSub }}>{roleLabel}</span>}
            <span style={{ fontSize: 10, color: C.border }}>·</span>
            <span style={{ fontSize: 10, color: C.inkSub }}>{timeAgo(demande.appliedAt)}</span>
          </div>
          <div style={{ fontSize: 10, color: C.cyan, marginTop: 2, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {demande.postTitre}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
          <StatusPill status={demande.status} small />
          <svg width="12" height="12" fill="none" stroke={C.inkSub} strokeWidth="2" viewBox="0 0 24 24"
            style={{ transition: 'transform .2s', transform: expanded ? 'rotate(180deg)' : 'none' }}>
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, padding: '16px', animation: 'fadeUp .2s ease' }}>
          {/* Info grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 12 }}>
            {[
              ['Email', demande.email],
              ['Téléphone', demande.phone],
              ['Ville', demande.ville],
              ['CIN', demande.cin],
              ['Soumis', demande.appliedAt ? new Date(demande.appliedAt).toLocaleDateString('fr-FR', { day:'numeric', month:'short', year:'numeric' }) : null],
            ].filter(([, v]) => v).map(([label, val]) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 9, padding: '8px 11px' }}>
                <div style={{ fontSize: 9, color: C.inkSub, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 12, color: C.ink, fontWeight: 600 }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Preferences */}
          {demande.preferences && Object.values(demande.preferences).some(Boolean) && (
            <div style={{ background: C.cyanDim, border: `1px solid ${C.cyanBrd}`, borderRadius: 11, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ fontSize: 9, color: C.cyan, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                {Icon.star} Préférences
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {Object.entries(demande.preferences).filter(([, v]) => v).map(([k, v]) => (
                  <span key={k} style={{ background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.border}`, borderRadius: 7, padding: '4px 9px', fontSize: 10, color: C.inkMid }}>
                    <span style={{ color: C.inkSub }}>{k}: </span>{v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {demande.status === 'PENDING' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button onClick={() => onAccept(demande.postId, demande.userId)} disabled={loading}
                style={{ padding: '10px', background: `linear-gradient(135deg,${C.green},#0a7a56)`, border: 'none', borderRadius: 10, color: '#fff', fontSize: 12, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? .6 : 1 }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Accepter
              </button>
              <button onClick={() => onReject(demande.postId, demande.userId)} disabled={loading}
                style={{ padding: '10px', background: 'transparent', border: `1.5px solid ${C.red}`, borderRadius: 10, color: C.red, fontSize: 12, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? .6 : 1 }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Refuser
              </button>
            </div>
          )}

          {/* Access code display when accepted */}
          {demande.status === 'ACCEPTED' && space && (
            <div style={{ background: 'rgba(16,185,129,0.06)', border: `1.5px solid ${C.greenBrd}`, borderRadius: 13, padding: '14px' }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#60A5FA', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
                Code d'accès envoyé à {demande.firstName}
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                {(space.code || '').split('').map((ch, i) => (
                  <div key={i} style={{ width: 34, height: 40, background: 'rgba(59,130,246,0.10)', border: '1.5px solid rgba(59,130,246,0.30)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: C.ink, fontFamily: 'monospace' }}>
                    {ch}
                  </div>
                ))}
              </div>
              <button disabled={sending || sent}
                onClick={async () => {
                  setSending(true);
                  try { await spaceAPI.sendCode(space.id, demande.userId); setSent(true); setTimeout(() => setSent(false), 5000); } catch {}
                  finally { setSending(false); }
                }}
                style={{ width:'100%', padding:'8px', borderRadius:9, border:`1px solid ${sent?C.greenBrd:'rgba(59,130,246,0.30)'}`, cursor:sending||sent?'default':'pointer', fontWeight:600, fontSize:11, transition:'all .18s', background:sent?'rgba(16,185,129,0.10)':'rgba(59,130,246,0.10)', color:sent?C.green:'#60A5FA' }}>
                {sent ? '✓ Code renvoyé !' : sending ? 'Envoi…' : `Renvoyer le code à ${demande.firstName}`}
              </button>
            </div>
          )}

          {demande.status === 'REJECTED' && (
            <div style={{ textAlign:'center', padding:'9px', background:'rgba(255,255,255,0.03)', borderRadius:9, fontSize:12, color:C.inkSub, border:`1px solid ${C.border}` }}>
              Candidature refusée
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════
   POST FORM MODAL
═══════════════════════════════════════ */
const inp = (err) => ({
  width:'100%', background:'rgba(255,255,255,0.04)', border:`1.5px solid ${err ? C.red : C.border}`,
  borderRadius:10, padding:'10px 13px', fontSize:13, color:C.ink,
  outline:'none', fontFamily:'inherit', boxSizing:'border-box',
});

function Field({ label, required, error, children }) {
  return (
    <div style={{ marginBottom:13 }}>
      <div style={{ fontSize:10, fontWeight:700, color:error?C.red:C.inkSub, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:5 }}>
        {label}{required && <span style={{ color:C.cyan }}> *</span>}
      </div>
      {children}
      {error && <div style={{ fontSize:11, color:C.red, marginTop:3 }}>⚠ {error}</div>}
    </div>
  );
}

function PostFormModal({ post, onClose, onSaved }) {
  const isEdit = !!post?.id;
  const [form, setForm] = useState(post ? {
    titre:post.titre||'', description:post.description||'', ville:post.ville||'',
    loyer:post.loyer||'', superficie:post.superficie||'', capacite:post.capacite||'',
    typeChambre:post.typeChambre||post.typeOccupant||'Chambre',
    departement:post.departement||'', emplacement:post.emplacement||'',
  } : EMPTY_FORM);
  const [image, setImage]   = useState(null);
  const [preview, setPreview] = useState(post?.imageUrl ? resolveImg(post.imageUrl) : null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [accessCode, setAccessCode] = useState(post?.accessCode || '');
  const [codeSaving, setCodeSaving] = useState(false);
  const [codeMsg, setCodeMsg] = useState(null);
  const upd = (k, v) => { setForm(p => ({ ...p, [k]:v })); setErrors(p => ({ ...p, [k]:null })); };

  const saveCode = async () => {
    const trimmed = accessCode.trim().toUpperCase();
    if (trimmed.length !== 6) { setCodeMsg({ text:'Exactement 6 caractères requis.', ok:false }); return; }
    setCodeSaving(true);
    try {
      await colocAPI.setAccessCode(post.id, trimmed);
      setCodeMsg({ text:'Code enregistré !', ok:true });
      setTimeout(() => setCodeMsg(null), 3000);
    } catch (e) {
      setCodeMsg({ text:e.response?.data?.message||'Erreur', ok:false });
    } finally { setCodeSaving(false); }
  };

  const submit = async () => {
    const e = {};
    if (!form.titre?.trim()) e.titre = 'Requis';
    if (!form.ville) e.ville = 'Requis';
    if (!form.loyer || Number(form.loyer) <= 0) e.loyer = 'Requis et > 0';
    if (!form.description?.trim()) e.description = 'Requis';
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('titre', form.titre.trim());
      fd.append('description', form.description.trim());
      fd.append('ville', form.ville);
      fd.append('loyer', form.loyer);
      if (form.superficie) fd.append('superficie', form.superficie);
      if (form.capacite) fd.append('capacite', form.capacite);
      fd.append('departement', form.departement || '');
      fd.append('emplacement', form.emplacement || '');
      fd.append('typeChambre', form.typeChambre || 'Chambre');
      if (image) fd.append('image', image);
      const res = isEdit ? await colocAPI.update(post.id, fd) : await colocAPI.create(fd);
      onSaved(res.data, isEdit);
      onClose();
    } catch (ex) {
      setErrors({ api: ex.response?.data?.message || 'Erreur lors de la publication' });
    } finally { setSaving(false); }
  };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(5,15,30,0.75)', backdropFilter:'blur(14px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:'#071630', border:`1px solid ${C.border}`, borderRadius:22, padding:'26px 28px', maxWidth:640, width:'100%', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 30px 80px rgba(0,0,0,0.4)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div style={{ fontSize:18, fontWeight:900, fontFamily:"'Playfair Display',serif", background:'linear-gradient(135deg,#EFF6FF,rgba(147,197,253,.7))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            {isEdit ? "Modifier l'annonce" : 'Publier une annonce'}
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.05)', border:`1px solid ${C.border}`, borderRadius:9, padding:'6px 12px', color:C.inkSub, cursor:'pointer', fontSize:12 }}>✕</button>
        </div>

        <Field label="Titre" required error={errors.titre}>
          <input value={form.titre} onChange={e => upd('titre', e.target.value)} placeholder="Ex: Studio Lac 1" style={inp(errors.titre)}/>
        </Field>
        <Field label="Description" required error={errors.description}>
          <textarea value={form.description} onChange={e => upd('description', e.target.value)} rows={3} style={{ ...inp(errors.description), resize:'vertical' }}/>
        </Field>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <Field label="Ville" required error={errors.ville}>
            <select value={form.ville} onChange={e => upd('ville', e.target.value)} style={inp(errors.ville)}>
              <option value="">Sélectionner...</option>
              {VILLES.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </Field>
          <Field label="Loyer (DT/mois)" required error={errors.loyer}>
            <input type="number" value={form.loyer} onChange={e => upd('loyer', e.target.value)} placeholder="450" style={inp(errors.loyer)}/>
          </Field>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <Field label="Département"><input value={form.departement} onChange={e => upd('departement', e.target.value)} placeholder="Ex: Lac 1" style={inp()}/></Field>
          <Field label="Emplacement"><input value={form.emplacement} onChange={e => upd('emplacement', e.target.value)} placeholder="Ex: 5 min ENIT" style={inp()}/></Field>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
          <Field label="Superficie (m²)"><input type="number" value={form.superficie} onChange={e => upd('superficie', e.target.value)} style={inp()}/></Field>
          <Field label="Capacité max"><input type="number" value={form.capacite} onChange={e => upd('capacite', e.target.value)} style={inp()}/></Field>
          <Field label="Type">
            <select value={form.typeChambre} onChange={e => upd('typeChambre', e.target.value)} style={inp()}>
              <option>Chambre</option><option>Studio</option><option>Appartement</option>
            </select>
          </Field>
        </div>

        {isEdit && (
          <div style={{ background:C.violetDim, border:`1px solid ${C.violetBrd}`, borderRadius:13, padding:'13px 15px', marginBottom:14 }}>
            <div style={{ fontSize:9, fontWeight:800, color:C.violet, textTransform:'uppercase', letterSpacing:'.07em', marginBottom:10, display:'flex', alignItems:'center', gap:5 }}>
              {Icon.key} Code d'accès à l'espace privé
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <input value={accessCode} onChange={e => { setAccessCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)); setCodeMsg(null); }} placeholder="6 caractères" maxLength={6}
                style={{ flex:1, background:'rgba(255,255,255,0.04)', border:`1.5px solid ${C.violetBrd}`, borderRadius:10, padding:'10px 14px', fontSize:20, fontWeight:800, color:C.ink, outline:'none', letterSpacing:'.18em', textAlign:'center', fontFamily:'monospace' }}/>
              <button onClick={saveCode} disabled={codeSaving||!isEdit}
                style={{ padding:'10px 14px', background:codeMsg?.ok?C.greenDim:C.violetDim, border:`1px solid ${codeMsg?.ok?C.greenBrd:C.violetBrd}`, borderRadius:10, color:codeMsg?.ok?C.green:C.violet, fontSize:12, fontWeight:700, cursor:codeSaving?'not-allowed':'pointer', whiteSpace:'nowrap' }}>
                {codeSaving?'…':codeMsg?.ok?'✓':'Enregistrer'}
              </button>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:5 }}>
              <span style={{ fontSize:10, color:accessCode.length===6?C.green:C.inkSub }}>{accessCode.length}/6</span>
              {codeMsg && <span style={{ fontSize:11, color:codeMsg.ok?C.green:C.red }}>{codeMsg.ok?'✓ ':'⚠ '}{codeMsg.text}</span>}
            </div>
          </div>
        )}

        <Field label="Photo du logement">
          <label style={{ display:'block', width:'100%', padding:'11px', borderRadius:11, border:`1.5px dashed ${C.border}`, background:'rgba(255,255,255,0.02)', color:C.inkSub, cursor:'pointer', textAlign:'center', fontSize:13 }}>
            📁 {preview ? 'Changer la photo' : 'Choisir une image'}
            <input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (f) { setImage(f); setPreview(URL.createObjectURL(f)); } }} style={{ display:'none' }}/>
          </label>
          {preview && <img src={preview} alt="" style={{ marginTop:9, width:'100%', maxHeight:150, objectFit:'cover', borderRadius:11, border:`1px solid ${C.border}` }}/>}
        </Field>

        {errors.api && <div style={{ background:C.redDim, border:`1px solid ${C.redBrd}`, borderRadius:10, padding:'9px 13px', color:C.red, fontSize:12, marginBottom:11 }}>⚠ {errors.api}</div>}

        <div style={{ display:'flex', gap:10 }}>
          <button onClick={submit} disabled={saving} style={{ flex:1, padding:'12px', background:saving?'rgba(34,211,238,0.3)':'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', borderRadius:11, color:'#fff', fontSize:14, fontWeight:700, cursor:saving?'not-allowed':'pointer' }}>
            {saving ? '⏳ Enregistrement…' : isEdit ? 'Mettre à jour' : '🚀 Publier'}
          </button>
          <button onClick={onClose} style={{ padding:'12px 20px', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:11, color:C.inkSub, fontSize:13, cursor:'pointer' }}>Annuler</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   CODE SETUP MODAL (post just approved)
═══════════════════════════════════════ */
function PostCodeSetupModal({ postTitre, onConfirm, onClose }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    const t = code.trim().toUpperCase();
    if (!t) { setError('Le code est requis.'); return; }
    if (t.length !== 6) { setError('Exactement 6 caractères.'); return; }
    setSaving(true);
    try { await onConfirm(t); } catch (e) { setError(e.response?.data?.message||e.message||'Erreur'); setSaving(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(5,15,30,0.80)', backdropFilter:'blur(14px)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:'#071630', border:`1px solid ${C.cyanBrd}`, borderRadius:22, padding:'32px', maxWidth:440, width:'100%', boxShadow:`0 30px 80px rgba(34,211,238,0.12)` }}>
        <div style={{ fontSize:36, textAlign:'center', marginBottom:12 }}>🎉</div>
        <div style={{ fontSize:20, fontWeight:900, fontFamily:"'Playfair Display',serif", color:C.ink, textAlign:'center', marginBottom:8 }}>Annonce validée !</div>
        <div style={{ fontSize:13, color:C.inkSub, textAlign:'center', marginBottom:24, lineHeight:1.7 }}>
          <span style={{ color:C.cyan, fontWeight:700 }}>"{postTitre}"</span> a été approuvée.<br/>
          Définissez votre <strong style={{ color:C.ink }}>code d'accès</strong> qui sera envoyé à vos colocataires.
        </div>
        <input autoFocus value={code}
          onChange={e => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)); setError(''); }}
          onKeyDown={e => e.key==='Enter' && handleSave()}
          placeholder="6 caractères" maxLength={6}
          style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1.5px solid ${error?C.red:C.cyanBrd}`, borderRadius:11, padding:'14px 16px', fontSize:24, fontWeight:800, color:C.ink, outline:'none', letterSpacing:'.22em', textAlign:'center', boxSizing:'border-box', marginBottom:6, fontFamily:'monospace' }}/>
        <div style={{ fontSize:10, color:code.length===6?C.green:C.inkSub, textAlign:'center', marginBottom:error?4:16 }}>{code.length}/6 · lettres et chiffres</div>
        {error && <div style={{ fontSize:11, color:C.red, marginBottom:14 }}>⚠ {error}</div>}
        <div style={{ background:C.cyanDim, border:`1px solid ${C.cyanBrd}`, borderRadius:10, padding:'11px 14px', fontSize:12, color:C.inkMid, marginBottom:20, lineHeight:1.6 }}>
          💡 Ce code sera partagé avec vos colocataires acceptés pour rejoindre votre espace privé.
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={handleSave} disabled={saving}
            style={{ flex:1, padding:'12px', background:saving?'rgba(34,211,238,0.3)':'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', borderRadius:11, color:'#fff', fontSize:14, fontWeight:700, cursor:saving?'not-allowed':'pointer' }}>
            {saving?'⏳ Sauvegarde…':'🔑 Enregistrer le code'}
          </button>
          <button onClick={onClose} style={{ padding:'12px 16px', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:11, color:C.inkSub, fontSize:13, cursor:'pointer' }}>Plus tard</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   CODE MODAL — enter code to accept applicant
═══════════════════════════════════════ */
function CodeModal({ applicantName, onConfirm, onClose }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async () => {
    const t = code.trim().toUpperCase();
    if (!t) { setError('Le code est requis.'); return; }
    if (t.length !== 6) { setError('Exactement 6 caractères.'); return; }
    setSubmitting(true);
    try { await onConfirm(t); } catch (e) { setError(e.response?.data?.message||e.message||'Erreur'); setSubmitting(false); }
  };
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(5,15,30,0.75)', backdropFilter:'blur(12px)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:'#071630', border:`1px solid ${C.border}`, borderRadius:20, padding:'28px 30px', maxWidth:400, width:'100%', boxShadow:'0 30px 80px rgba(0,0,0,0.4)' }}>
        <div style={{ fontSize:17, fontWeight:900, fontFamily:"'Playfair Display',serif", color:C.ink, marginBottom:6, display:'flex', alignItems:'center', gap:7 }}>
          {Icon.key} Choisissez un code d'accès
        </div>
        <div style={{ fontSize:13, color:C.inkSub, marginBottom:20, lineHeight:1.6 }}>
          Ce code sera envoyé à <span style={{ color:C.cyan, fontWeight:700 }}>{applicantName}</span> pour rejoindre votre espace.
        </div>
        <input autoFocus value={code}
          onChange={e => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)); setError(''); }}
          onKeyDown={e => e.key==='Enter' && handleSubmit()}
          placeholder="6 caractères" maxLength={6}
          style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1.5px solid ${error?C.red:C.cyanBrd}`, borderRadius:11, padding:'13px 16px', fontSize:22, fontWeight:800, color:C.ink, outline:'none', letterSpacing:'.22em', textAlign:'center', boxSizing:'border-box', marginBottom:4, fontFamily:'monospace' }}/>
        <div style={{ fontSize:10, color:code.length===6?C.green:C.inkSub, textAlign:'center', marginBottom:error?4:14 }}>{code.length}/6</div>
        {error && <div style={{ fontSize:11, color:C.red, marginBottom:14 }}>⚠ {error}</div>}
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={handleSubmit} disabled={submitting}
            style={{ flex:1, padding:'12px', background:submitting?'rgba(16,185,129,0.3)':'linear-gradient(135deg,#10B981,#0a7a56)', border:'none', borderRadius:11, color:'#fff', fontSize:14, fontWeight:700, cursor:submitting?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
            {submitting?'Envoi…':'Accepter & envoyer'}
          </button>
          <button onClick={onClose} style={{ padding:'12px 16px', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:11, color:C.inkSub, fontSize:13, cursor:'pointer' }}>Annuler</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   TOAST
═══════════════════════════════════════ */
function Toast({ show, message, type }) {
  if (!show) return null;
  return (
    <div style={{ position:'fixed', bottom:28, right:28, zIndex:999, background:type==='error'?C.red:C.green, borderRadius:14, padding:'13px 20px', fontSize:13, fontWeight:700, color:'#fff', boxShadow:'0 8px 32px rgba(0,0,0,0.25)', animation:'fadeUp .3s ease', display:'flex', alignItems:'center', gap:8 }}>
      {type==='error'?'⚠':type==='success'?'✓':''} {message}
    </div>
  );
}

/* ═══════════════════════════════════════
   EMPTY STATE — posts
═══════════════════════════════════════ */
function EmptyPosts({ onAdd }) {
  return (
    <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:18, padding:'36px 20px', textAlign:'center' }}>
      <div style={{ color:C.inkSub, marginBottom:12 }}>{Icon.home}</div>
      <div style={{ fontSize:14, fontWeight:700, color:C.inkMid, marginBottom:6 }}>Aucune annonce</div>
      <div style={{ fontSize:12, color:C.inkSub, marginBottom:18, lineHeight:1.6 }}>Publiez votre première annonce pour trouver des colocataires.</div>
      <button onClick={onAdd} style={{ background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'#fff', borderRadius:10, padding:'10px 18px', fontSize:12, fontWeight:700, cursor:'pointer' }}>
        + Publier une annonce
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════ */
export default function MyColocPage() {
  const { user } = useAuth();
  const { refresh: refreshNotifs } = useNotifications();
  const { refresh: refreshSpace } = useSpace();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts,         setPosts]         = useState([]);
  const [spaces,        setSpaces]        = useState({});
  const [loading,       setLoading]       = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showForm,      setShowForm]      = useState(false);
  const [editPost,      setEditPost]      = useState(null);
  const [toast,         setToast]         = useState({ show:false, message:'', type:'success' });
  const [demandeFilter, setDemandeFilter] = useState('ALL');
  const [codeModal,     setCodeModal]     = useState(null);
  const [codeSetupModal,setCodeSetupModal]= useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ show:true, message, type });
    setTimeout(() => setToast(t => ({ ...t, show:false })), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [postsRes, spacesRes] = await Promise.all([colocAPI.getMine(), spaceAPI.getAllMine()]);
      setPosts(postsRes.data || []);
      const map = {};
      (spacesRes.data || []).forEach(s => { map[s.postId] = s; });
      setSpaces(map);
    } catch { setPosts([]); } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  useEffect(() => {
    const postId = searchParams.get('codeSetup');
    if (!postId || posts.length === 0) return;
    const target = posts.find(p => p.id === postId);
    if (target && !target.accessCode) setCodeSetupModal({ postId:target.id, titre:target.titre });
    setSearchParams({}, { replace:true });
  }, [posts, searchParams]); // eslint-disable-line

  const handleCodeSetupConfirm = async (code) => {
    try {
      await colocAPI.setAccessCode(codeSetupModal.postId, code);
      setCodeSetupModal(null);
      await refreshSpace();
      navigate('/space');
    } catch (e) { throw e; }
  };

  const allDemandes = posts.flatMap(post =>
    (post.candidaturesDetails || []).map(c => ({ ...c, postId:post.id, postTitre:post.titre }))
  ).sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

  const filteredDemandes = demandeFilter === 'ALL' ? allDemandes : allDemandes.filter(d => d.status === demandeFilter);
  const pendingCount = allDemandes.filter(d => d.status === 'PENDING').length;
  const acceptedCount = allDemandes.filter(d => d.status === 'ACCEPTED').length;
  const rejectedCount = allDemandes.filter(d => d.status === 'REJECTED').length;

  const handleAccept = (postId, userId) => {
    const post = posts.find(p => p.id === postId);
    if (post?.accessCode) { handleAcceptWithCode(null, postId, userId); return; }
    const demande = allDemandes.find(d => d.postId === postId && d.userId === userId);
    const applicantName = demande ? `${demande.firstName||''} ${demande.lastName||''}`.trim() : 'le candidat';
    setCodeModal({ postId, userId, applicantName });
  };

  const handleAcceptWithCode = async (code, overridePostId, overrideUserId) => {
    const postId = overridePostId || codeModal?.postId;
    const userId = overrideUserId || codeModal?.userId;
    setActionLoading(true);
    try {
      await colocAPI.decideCandidature(postId, userId, 'ACCEPTED', code);
      setCodeModal(null);
      await refreshSpace();
      refreshNotifs();
      navigate('/space');
    } catch (e) { setActionLoading(false); throw e; }
    setActionLoading(false);
  };

  const handleReject = async (postId, userId) => {
    setActionLoading(true);
    try {
      await colocAPI.decideCandidature(postId, userId, 'REJECTED');
      await load();
      showToast('Candidature refusée.');
    } catch (e) { showToast(e.response?.data?.message || 'Erreur', 'error'); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try { await colocAPI.delete(postId); await load(); showToast('Annonce supprimée.'); }
    catch { showToast('Erreur suppression', 'error'); }
  };

  const handleSaved = async () => {
    await load();
    showToast(editPost ? 'Annonce mise à jour !' : 'Annonce publiée ! En attente de validation.');
  };

  return (
    <AppLayout>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
      <Topbar
        title="Mon Logement"
        subtitle={`${posts.length} annonce${posts.length!==1?'s':''} · ${pendingCount} demande${pendingCount!==1?'s':''} en attente`}
        actions={
          <button onClick={() => { setEditPost(null); setShowForm(true); }}
            style={{ background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'#fff', borderRadius:11, padding:'10px 18px', fontSize:13, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Publier une annonce
          </button>
        }
      />

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'80px 0' }}><Spinner size={44}/></div>
      ) : (
        <div style={{ padding:'0 30px 30px' }}>

          {/* ── Stats bar ── */}
          <div style={{ display:'flex', gap:12, marginBottom:26 }}>
            <MiniStat label="Annonces" value={posts.length} color={C.cyan}
              icon={<svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}/>
            <MiniStat label="En attente" value={pendingCount} color={C.amber}
              icon={<svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}/>
            <MiniStat label="Acceptées" value={acceptedCount} color={C.green}
              icon={<svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}/>
            <MiniStat label="Refusées" value={rejectedCount} color={C.red}
              icon={<svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>}/>
          </div>

          {/* ── Main grid ── */}
          <div style={{ display:'grid', gridTemplateColumns:'340px 1fr', gap:24, alignItems:'start' }}>

            {/* LEFT: Mes annonces */}
            <div>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                <div style={{ fontSize:10, fontWeight:800, color:C.inkSub, textTransform:'uppercase', letterSpacing:'.08em' }}>
                  Mes annonces <span style={{ color:C.cyan }}>({posts.length})</span>
                </div>
              </div>

              {posts.length === 0
                ? <EmptyPosts onAdd={() => setShowForm(true)}/>
                : posts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onEdit={() => { setEditPost(post); setShowForm(true); }}
                      onDelete={() => handleDelete(post.id)}
                      onSetupCode={(p) => setCodeSetupModal({ postId:p.id, titre:p.titre })}
                    />
                  ))
              }
            </div>

            {/* RIGHT: Demandes reçues */}
            <div>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, flexWrap:'wrap', gap:10 }}>
                <div style={{ fontSize:10, fontWeight:800, color:C.inkSub, textTransform:'uppercase', letterSpacing:'.08em', display:'flex', alignItems:'center', gap:8 }}>
                  Demandes reçues
                  {pendingCount > 0 && (
                    <span style={{ background:C.red, color:'#fff', borderRadius:10, padding:'2px 8px', fontSize:9, fontWeight:800 }}>
                      {pendingCount} en attente
                    </span>
                  )}
                </div>

                {/* Filter tabs */}
                <div style={{ display:'flex', gap:4, background:'rgba(255,255,255,0.03)', border:`1px solid ${C.border}`, borderRadius:10, padding:3 }}>
                  {[
                    { key:'ALL',      label:`Toutes (${allDemandes.length})` },
                    { key:'PENDING',  label:`⏳ ${allDemandes.filter(d=>d.status==='PENDING').length}` },
                    { key:'ACCEPTED', label:`✓ ${allDemandes.filter(d=>d.status==='ACCEPTED').length}` },
                    { key:'REJECTED', label:`✕ ${allDemandes.filter(d=>d.status==='REJECTED').length}` },
                  ].map(f => (
                    <div key={f.key} onClick={() => setDemandeFilter(f.key)}
                      style={{ padding:'5px 12px', borderRadius:7, cursor:'pointer', fontSize:11, fontWeight:demandeFilter===f.key?700:400, background:demandeFilter===f.key?C.cyanDim:'transparent', color:demandeFilter===f.key?C.cyan:C.inkSub, border:`1px solid ${demandeFilter===f.key?C.cyanBrd:'transparent'}`, transition:'all .15s' }}>
                      {f.label}
                    </div>
                  ))}
                </div>
              </div>

              {filteredDemandes.length === 0 ? (
                <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:18, padding:'60px 20px', textAlign:'center' }}>
                  <div style={{ color:C.inkSub, display:'flex', justifyContent:'center', marginBottom:14 }}>{Icon.inbox}</div>
                  <div style={{ fontSize:15, fontWeight:700, color:C.inkMid, marginBottom:8 }}>Aucune demande</div>
                  <div style={{ fontSize:13, color:C.inkSub, lineHeight:1.7 }}>
                    {allDemandes.length === 0
                      ? 'Les candidatures apparaîtront ici dès que quelqu\'un postule à vos annonces.'
                      : 'Aucune demande dans cette catégorie.'}
                  </div>
                </div>
              ) : (
                <div style={{ animation:'fadeUp .3s ease' }}>
                  {filteredDemandes.map((d, i) => (
                    <DemandeCard
                      key={`${d.postId}-${d.userId}-${i}`}
                      demande={d}
                      space={spaces[d.postId] || null}
                      onAccept={handleAccept}
                      onReject={handleReject}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <PostFormModal post={editPost} onClose={() => { setShowForm(false); setEditPost(null); }} onSaved={handleSaved}/>
      )}
      {codeSetupModal && (
        <PostCodeSetupModal postTitre={codeSetupModal.titre} onConfirm={handleCodeSetupConfirm} onClose={() => setCodeSetupModal(null)}/>
      )}
      {codeModal && (
        <CodeModal applicantName={codeModal.applicantName} onConfirm={handleAcceptWithCode} onClose={() => setCodeModal(null)}/>
      )}
      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </AppLayout>
  );
}
