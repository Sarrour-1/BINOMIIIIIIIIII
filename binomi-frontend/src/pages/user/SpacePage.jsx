import React, { useState, useRef, useEffect, useCallback } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { useSpace } from '../../context/ColocationSpaceContext';
import { useAuth } from '../../context/AuthContext';
import { spaceAPI, colocAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

const T = {
  navy: '#071630', steel: '#3B82F6', sky: '#60A5FA', ice: '#EFF6FF',
  glass: 'rgba(59,130,246,0.12)', glassMid: 'rgba(59,130,246,0.20)',
  border: 'rgba(59,130,246,0.22)', borderHov: 'rgba(96,165,250,0.42)',
  red: '#EF4444', redGlass: 'rgba(239,68,68,0.12)', redBorder: 'rgba(239,68,68,0.30)',
};

const MEMBER_PALETTE = ['#3B82F6','#60A5FA','#22D3EE','#7F77DD','#D4537E','#F59E0B'];
function memberColor(uid = '') {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = uid.charCodeAt(i) + ((h << 5) - h);
  return MEMBER_PALETTE[Math.abs(h) % MEMBER_PALETTE.length];
}
function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

const QUICK_LINKS = [
  { path: '/messages', icon: '💬', label: 'Messages',   desc: 'Discutez avec vos colocataires' },
  { path: '/tasks',    icon: '✅', label: 'Tâches',     desc: 'Gérez les corvées partagées'    },
  { path: '/calendar', icon: '📅', label: 'Calendrier', desc: 'Planifiez vos événements'       },
  { path: '/budget',   icon: '💰', label: 'Budget',     desc: 'Suivi des dépenses communes'    },
];

/* ──────────────────────────────────────
   JOIN FORM — shown when user has no space
────────────────────────────────────── */
function JoinForm() {
  const { joinByCode } = useSpace();
  const navigate = useNavigate();
  const [code,    setCode]    = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const inputs = useRef([]);

  const chars = code.split('').concat(Array(6).fill('')).slice(0, 6);

  const handleKey = (i, e) => {
    if (e.key === 'Backspace') {
      const next = code.slice(0, i) + code.slice(i + 1);
      setCode(next);
      if (i > 0) inputs.current[i - 1]?.focus();
    } else if (/^[A-Za-z0-9]$/.test(e.key)) {
      const next = (code.slice(0, i) + e.key.toUpperCase() + code.slice(i + 1)).slice(0, 6);
      setCode(next);
      if (i < 5) inputs.current[i + 1]?.focus();
    }
    e.preventDefault();
  };

  const handleJoin = async () => {
    if (code.length < 6) return;
    setLoading(true); setError('');
    try {
      await joinByCode(code);
      // Context sets space → component re-renders → SpaceDashboard shown
      navigate('/space');
    } catch (e) {
      setError(e?.response?.data?.message || 'Code invalide ou introuvable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', flex:1, alignItems:'center', justifyContent:'center', padding:32 }}>
      <div style={{ maxWidth:480, width:'100%' }}>

        {/* Icon */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:80, height:80, borderRadius:24, background:T.glassMid, border:`1.5px solid ${T.borderHov}`, display:'inline-flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
            <svg width="36" height="36" fill="none" stroke={T.sky} strokeWidth="1.6" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <div style={{ fontSize:26, fontWeight:900, color:T.ice, fontFamily:"'Playfair Display',serif", marginBottom:10 }}>
            Rejoindre un espace privé
          </div>
          <div style={{ fontSize:14, color:T.sky, lineHeight:1.7 }}>
            Entrez le code à 6 caractères reçu par notification pour accéder à votre espace de colocation.
          </div>
        </div>

        {/* Code inputs */}
        <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:20 }}>
          {chars.map((ch, i) => (
            <input
              key={i}
              ref={el => inputs.current[i] = el}
              value={ch}
              onKeyDown={e => handleKey(i, e)}
              onChange={() => {}}
              maxLength={1}
              style={{
                width:52, height:62, textAlign:'center', fontSize:22, fontWeight:900,
                color:T.ice, caretColor:'transparent',
                background: ch ? T.glassMid : T.glass,
                border:`2px solid ${ch ? T.borderHov : T.border}`,
                borderRadius:14, outline:'none', transition:'all .15s',
              }}
              onFocus={e => e.target.style.borderColor = T.sky}
              onBlur={e => e.target.style.borderColor = ch ? T.borderHov : T.border}
            />
          ))}
        </div>

        {error && (
          <div style={{ textAlign:'center', color:T.red, fontSize:13, marginBottom:14, background:T.redGlass, border:`1px solid ${T.redBorder}`, borderRadius:10, padding:'8px 16px' }}>
            {error}
          </div>
        )}

        <button
          onClick={handleJoin}
          disabled={code.length < 6 || loading}
          style={{
            width:'100%', padding:'14px', borderRadius:14, border:'none',
            background: code.length === 6 && !loading
              ? 'linear-gradient(135deg,#3B82F6,#60A5FA)' : T.glass,
            color: code.length === 6 && !loading ? T.navy : T.steel,
            fontSize:15, fontWeight:800,
            cursor: code.length === 6 && !loading ? 'pointer' : 'default',
            transition:'all .18s',
          }}>
          {loading ? 'Connexion en cours…' : 'Rejoindre l\'espace'}
        </button>

        <div style={{ textAlign:'center', marginTop:16, fontSize:12, color:T.steel }}>
          Pas encore de candidature acceptée ?{' '}
          <span style={{ color:T.sky, cursor:'pointer', fontWeight:700, textDecoration:'underline' }}
            onClick={() => navigate('/colocs')}>
            Voir les logements
          </span>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────
   SPACE DASHBOARD — shown when user has a space
────────────────────────────────────── */
function SpaceDashboard({ space }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { leaveSpace } = useSpace();
  const [copied, setCopied]               = useState(false);
  const [inviteEmail, setInviteEmail]     = useState('');
  const [inviteStatus, setInviteStatus]   = useState(null);
  const [inviting, setInviting]           = useState(false);
  const [leaving, setLeaving]             = useState(false);
  const [confirmLeave, setConfirmLeave]   = useState(false);
  const [applications, setApplications]   = useState([]);
  const [appActioning, setAppActioning]   = useState(null); // userId being actioned
  const members = Object.entries(space.memberNames || {});

  // Only the first member (owner) can manage applications
  const isOwner = space.memberIds?.[0] === user?.id;

  const fetchApplications = useCallback(async () => {
    if (!space.postId || !isOwner) return;
    try {
      const res = await colocAPI.getCandidatures(space.postId);
      const pending = (res.data || []).filter(c => c.status === 'PENDING');
      setApplications(pending);
    } catch { setApplications([]); }
  }, [space.postId, isOwner]);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const handleAccept = async (applicantId) => {
    setAppActioning(applicantId);
    try {
      await colocAPI.decideCandidature(space.postId, applicantId, 'ACCEPTED', null);
      await fetchApplications();
    } catch (e) {
      alert(e?.response?.data?.message || 'Erreur lors de l\'acceptation.');
    } finally { setAppActioning(null); }
  };

  const handleReject = async (applicantId) => {
    setAppActioning(applicantId);
    try {
      await colocAPI.decideCandidature(space.postId, applicantId, 'REJECTED', null);
      await fetchApplications();
    } catch (e) {
      alert(e?.response?.data?.message || 'Erreur lors du refus.');
    } finally { setAppActioning(null); }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(space.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true); setInviteStatus(null);
    try {
      await spaceAPI.inviteByEmail(space.id, inviteEmail.trim());
      setInviteStatus({ type: 'success', msg: 'Invitation envoyée ! Le code a été transmis par notification.' });
      setInviteEmail('');
    } catch (e) {
      setInviteStatus({ type: 'error', msg: e?.response?.data?.message || 'Erreur lors de l\'envoi.' });
    } finally {
      setInviting(false);
    }
  };

  const handleLeave = async () => {
    setLeaving(true);
    try {
      await leaveSpace(space.id);
      navigate('/home');
    } catch (e) {
      alert(e?.response?.data?.message || 'Erreur lors de la sortie de l\'espace.');
      setLeaving(false);
      setConfirmLeave(false);
    }
  };

  return (
    <div style={{ padding:'32px 36px', flex:1, overflow:'auto' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:32 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.08em', marginBottom:6 }}>
            Espace privé de colocation
          </div>
          <div style={{ fontSize:28, fontWeight:900, color:T.ice, fontFamily:"'Playfair Display',serif" }}>
            {space.postTitre || 'Ma Colocation'}
          </div>
        </div>
        {/* Leave space button */}
        <button
          onClick={() => setConfirmLeave(true)}
          style={{
            display:'flex', alignItems:'center', gap:7, padding:'9px 16px',
            background:T.redGlass, border:`1px solid ${T.redBorder}`,
            borderRadius:11, color:T.red, fontSize:12, fontWeight:700,
            cursor:'pointer', transition:'all .18s', flexShrink:0,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.20)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = T.redGlass; }}
        >
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Quitter l'espace
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:24, alignItems:'start' }}>

        {/* Left column */}
        <div>
          {/* Code card */}
          <div style={{ background:T.glassMid, border:`1.5px solid ${T.borderHov}`, borderRadius:20, padding:'24px 28px', marginBottom:20 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.08em', marginBottom:12 }}>
              Code d'invitation — partagez-le avec vos colocataires
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ display:'flex', gap:8 }}>
                {(space.code || '').split('').map((ch, i) => (
                  <div key={i} style={{ width:44, height:52, background:T.glass, border:`1.5px solid ${T.border}`, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:900, color:T.ice }}>
                    {ch}
                  </div>
                ))}
              </div>
              <button onClick={copyCode}
                style={{ marginLeft:8, background: copied ? 'rgba(16,185,129,0.18)' : T.glass, border:`1px solid ${copied ? 'rgba(16,185,129,0.40)' : T.border}`, color: copied ? '#10B981' : T.sky, borderRadius:12, padding:'10px 16px', fontSize:12, fontWeight:700, cursor:'pointer', transition:'all .2s', whiteSpace:'nowrap' }}>
                {copied ? '✓ Copié !' : 'Copier'}
              </button>
            </div>
            <div style={{ fontSize:12, color:T.steel, marginTop:12, lineHeight:1.6 }}>
              Vos colocataires entrent ce code sur la page <strong style={{ color:T.sky }}>Mon Espace</strong> pour rejoindre cet espace privé.
            </div>
          </div>

          {/* Invite by email */}
          <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:20, padding:'22px 26px', marginBottom:20 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.08em', marginBottom:10 }}>
              Inviter un colocataire par e-mail
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <input
                type="email"
                value={inviteEmail}
                onChange={e => { setInviteEmail(e.target.value); setInviteStatus(null); }}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
                placeholder="email@exemple.com"
                style={{ flex:1, background:'rgba(59,130,246,0.08)', border:`1.5px solid ${T.border}`, borderRadius:11, padding:'10px 14px', fontSize:13, color:T.ice, outline:'none', fontFamily:'inherit' }}
                onFocus={e => e.target.style.borderColor = T.sky}
                onBlur={e => e.target.style.borderColor = T.border}
              />
              <button onClick={handleInvite} disabled={!inviteEmail.trim() || inviting}
                style={{ background: inviteEmail.trim() && !inviting ? 'linear-gradient(135deg,#3B82F6,#60A5FA)' : T.glass, border:'none', color: inviteEmail.trim() && !inviting ? '#071630' : T.steel, borderRadius:11, padding:'10px 18px', fontSize:13, fontWeight:800, cursor: inviteEmail.trim() && !inviting ? 'pointer' : 'default', transition:'all .18s', whiteSpace:'nowrap' }}>
                {inviting ? '…' : 'Envoyer'}
              </button>
            </div>
            {inviteStatus && (
              <div style={{ marginTop:10, padding:'9px 14px', borderRadius:10, fontSize:12, background: inviteStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : T.redGlass, border: `1px solid ${inviteStatus.type === 'success' ? 'rgba(16,185,129,0.30)' : T.redBorder}`, color: inviteStatus.type === 'success' ? '#10B981' : T.red }}>
                {inviteStatus.type === 'success' ? '✓ ' : '⚠ '}{inviteStatus.msg}
              </div>
            )}
          </div>

          {/* Pending applications — owner only */}
          {isOwner && (
            <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:20, padding:'22px 26px', marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.08em' }}>
                    Demandes en attente
                  </div>
                  {applications.length > 0 && (
                    <div style={{ background:'rgba(239,68,68,0.18)', border:'1px solid rgba(239,68,68,0.35)', borderRadius:20, padding:'1px 8px', fontSize:11, fontWeight:800, color:'#EF4444' }}>
                      {applications.length}
                    </div>
                  )}
                </div>
                <button onClick={fetchApplications} style={{ background:'none', border:'none', cursor:'pointer', color:T.steel, fontSize:11, fontWeight:600 }}>↻ Actualiser</button>
              </div>

              {applications.length === 0 ? (
                <div style={{ textAlign:'center', padding:'18px 0', fontSize:12, color:T.steel }}>
                  Aucune demande en attente
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {applications.map(app => {
                    const fullName = `${app.firstName || ''} ${app.lastName || ''}`.trim() || app.email || 'Candidat';
                    const role = app.role === 'STUDENT' ? '🎓 Étudiant(e)' : app.role === 'WORKER' ? '💼 Travailleur(se)' : '';
                    const acting = appActioning === app.userId;
                    return (
                      <div key={app.userId} style={{ background:'rgba(59,130,246,0.08)', border:`1px solid ${T.border}`, borderRadius:14, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
                        {/* Avatar */}
                        <div style={{ width:40, height:40, borderRadius:'50%', background:`${memberColor(app.userId)}22`, border:`2px solid ${memberColor(app.userId)}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color:memberColor(app.userId), flexShrink:0 }}>
                          {initials(fullName)}
                        </div>
                        {/* Info */}
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:13, fontWeight:700, color:T.ice }}>{fullName}</div>
                          {role && <div style={{ fontSize:11, color:T.steel, marginTop:2 }}>{role}</div>}
                        </div>
                        {/* Actions */}
                        <div style={{ display:'flex', gap:7, flexShrink:0 }}>
                          <button
                            onClick={() => handleAccept(app.userId)}
                            disabled={acting}
                            style={{ background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.35)', borderRadius:9, padding:'7px 13px', fontSize:12, fontWeight:700, color:'#10B981', cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? .6 : 1, transition:'all .17s' }}
                            onMouseEnter={e => { if (!acting) e.currentTarget.style.background = 'rgba(16,185,129,0.28)'; }}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.15)'}
                          >
                            {acting ? '…' : '✓ Accepter'}
                          </button>
                          <button
                            onClick={() => handleReject(app.userId)}
                            disabled={acting}
                            style={{ background:T.redGlass, border:`1px solid ${T.redBorder}`, borderRadius:9, padding:'7px 13px', fontSize:12, fontWeight:700, color:T.red, cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? .6 : 1, transition:'all .17s' }}
                            onMouseEnter={e => { if (!acting) e.currentTarget.style.background = 'rgba(239,68,68,0.22)'; }}
                            onMouseLeave={e => e.currentTarget.style.background = T.redGlass}
                          >
                            ✕ Refuser
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Quick access */}
          <div style={{ fontSize:13, fontWeight:700, color:T.steel, marginBottom:14, textTransform:'uppercase', letterSpacing:'.06em' }}>
            Accès rapide
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {QUICK_LINKS.map(link => (
              <div key={link.path} onClick={() => navigate(link.path)}
                style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:16, padding:'20px', cursor:'pointer', transition:'all .18s' }}
                onMouseEnter={e => { e.currentTarget.style.background = T.glassMid; e.currentTarget.style.borderColor = T.borderHov; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = T.glass; e.currentTarget.style.borderColor = T.border; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ fontSize:28, marginBottom:10 }}>{link.icon}</div>
                <div style={{ fontSize:14, fontWeight:800, color:T.ice, marginBottom:4 }}>{link.label}</div>
                <div style={{ fontSize:11, color:T.steel, lineHeight:1.5 }}>{link.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — members */}
        <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:20, padding:'22px' }}>
          <div style={{ fontSize:13, fontWeight:800, color:T.ice, marginBottom:16 }}>
            Membres ({members.length})
          </div>
          {members.length === 0 && (
            <div style={{ fontSize:12, color:T.steel }}>Aucun membre pour l'instant.</div>
          )}
          {members.map(([uid, name]) => {
            const color = memberColor(uid);
            const isMe = uid === user?.id;
            return (
              <div key={uid} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                <div style={{ width:38, height:38, borderRadius:'50%', background:`${color}22`, border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color, flexShrink:0 }}>
                  {initials(name)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:T.ice }}>{name}{isMe && <span style={{ marginLeft:6, fontSize:10, color:T.sky, fontWeight:600 }}>(vous)</span>}</div>
                  <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:2 }}>
                    <div style={{ width:7, height:7, borderRadius:'50%', background:'#10B981' }} />
                    <span style={{ fontSize:10, color:T.steel }}>En ligne</span>
                  </div>
                </div>
              </div>
            );
          })}

          {members.length < 2 && (
            <div style={{ marginTop:14, padding:'12px', background:'rgba(245,158,11,0.10)', border:'1px solid rgba(245,158,11,0.25)', borderRadius:12, fontSize:12, color:'#F59E0B', lineHeight:1.6 }}>
              ⏳ Partagez le code ci-dessus pour que votre colocataire rejoigne l'espace.
            </div>
          )}

          {space.loyer > 0 && (
            <div style={{ marginTop:16, paddingTop:16, borderTop:`1px solid ${T.border}` }}>
              <div style={{ fontSize:11, fontWeight:700, color:T.steel, marginBottom:6, textTransform:'uppercase', letterSpacing:'.06em' }}>Loyer mensuel</div>
              <div style={{ fontSize:20, fontWeight:900, color:T.ice }}>{space.loyer} DT</div>
              <div style={{ fontSize:11, color:T.steel, marginTop:2 }}>
                ≈ {Math.round(space.loyer / Math.max(members.length, 1))} DT / pers.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Leave confirmation modal */}
      {confirmLeave && (
        <div style={{ position:'fixed', inset:0, background:'rgba(7,22,48,0.85)', backdropFilter:'blur(10px)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center' }}
          onClick={() => setConfirmLeave(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background:'rgba(7,22,48,0.97)', border:'1px solid rgba(239,68,68,0.30)', borderRadius:20, padding:'32px', maxWidth:380, width:'90%', textAlign:'center' }}>
            <div style={{ width:56, height:56, borderRadius:16, background:T.redGlass, border:`1px solid ${T.redBorder}`, display:'inline-flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
              <svg width="26" height="26" fill="none" stroke={T.red} strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </div>
            <div style={{ fontSize:18, fontWeight:900, color:T.ice, fontFamily:"'Playfair Display',serif", marginBottom:10 }}>
              Quitter l'espace ?
            </div>
            <div style={{ fontSize:13, color:T.sky, lineHeight:1.7, marginBottom:24 }}>
              Vous serez retiré de cet espace privé. Pour le rejoindre à nouveau, vous devrez entrer le code d'accès.
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setConfirmLeave(false)} style={{ flex:1, padding:'11px', background:T.glass, border:`1px solid ${T.border}`, borderRadius:11, color:T.sky, fontSize:13, fontWeight:700, cursor:'pointer' }}>
                Annuler
              </button>
              <button onClick={handleLeave} disabled={leaving} style={{ flex:1, padding:'11px', background:'linear-gradient(135deg,#EF4444,#DC2626)', border:'none', borderRadius:11, color:'#fff', fontSize:13, fontWeight:800, cursor: leaving ? 'not-allowed' : 'pointer', opacity: leaving ? .7 : 1 }}>
                {leaving ? 'Départ…' : 'Quitter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────
   PAGE ROOT
────────────────────────────────────── */
export default function SpacePage() {
  const { space, loading } = useSpace();

  if (loading) {
    return (
      <AppLayout>
        <div style={{ display:'flex', flex:1, alignItems:'center', justifyContent:'center', color:T.steel }}>
          Chargement…
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {space ? <SpaceDashboard space={space} /> : <JoinForm />}
    </AppLayout>
  );
}
