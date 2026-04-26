import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Badge, Spinner, Btn } from '../../components/common/UI';
import { userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const resolveAvatar = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${BASE_URL}/uploads/${url}`;
};

const PREF_META = {
  budget:   { label: 'Budget',    icon: '💰', color: '#F59E0B' },
  ville:    { label: 'Ville',     icon: '📍', color: '#60A5FA' },
  colocs:   { label: 'Binômes',  icon: '👥', color: '#A78BFA' },
  horaire:  { label: 'Rythme',    icon: '🕐', color: '#22D3EE' },
  ambiance: { label: 'Ambiance',  icon: '🏠', color: '#34D399' },
  proprete: { label: 'Propreté',  icon: '✨', color: '#F472B6' },
  cuisine:  { label: 'Cuisine',   icon: '🍳', color: '#FB923C' },
  fumeur:   { label: 'Tabac',     icon: '🚭', color: '#EF4444' },
  animaux:  { label: 'Animaux',   icon: '🐾', color: '#4ADE80' },
  bio:      { label: 'À propos',  icon: '📝', color: '#818CF8' },
};

/* ── Avatar clickable ── */
function AvatarCircle({ src, name, size = 72, onUpload, uploading }) {
  const fileRef = useRef(null);
  const initials = (name || '?').split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{ position: 'relative', display: 'inline-block', flexShrink: 0 }}
      onClick={() => !uploading && fileRef.current?.click()} title="Changer la photo">
      <div style={{
        width: size, height: size, borderRadius: '50%', cursor: 'pointer',
        background: src ? 'transparent' : 'linear-gradient(135deg,#2563EB,#22D3EE)',
        border: '2.5px solid rgba(96,165,250,0.35)', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 0 4px rgba(59,130,246,0.10), 0 4px 20px rgba(59,130,246,0.35)',
      }}>
        {src
          ? <img src={src} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={{ fontSize: size * 0.32, fontWeight: 900, color: '#fff', fontFamily: "'Playfair Display',serif" }}>{initials}</span>}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(3,9,18,0.60)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: uploading ? 1 : 0, transition: 'opacity .18s',
        }}>
          {uploading
            ? <div style={{ width: 22, height: 22, border: '3px solid #60A5FA', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
            : <svg width="18" height="18" fill="none" stroke="#60A5FA" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>}
        </div>
      </div>
      <div style={{
        position: 'absolute', bottom: 0, right: 0, width: 22, height: 22,
        background: 'linear-gradient(135deg,#2563EB,#22D3EE)', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '2px solid #030912', boxShadow: '0 2px 8px rgba(34,211,238,0.50)',
      }}>
        <svg width="10" height="10" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
        onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
    </div>
  );
}

/* ── Score ring ── */
function ScoreRing({ pct, size = 48 }) {
  const color = pct < 40 ? '#EF4444' : pct < 70 ? '#F59E0B' : pct < 90 ? '#10B981' : '#22D3EE';
  const r = (size / 2) - 5;
  const circ = 2 * Math.PI * r;
  const cx = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(96,165,250,0.10)" strokeWidth="4.5" />
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={color} strokeWidth="4.5"
        strokeDasharray={`${(pct / 100) * circ} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cx})`} style={{ transition: 'stroke-dasharray .6s ease' }} />
      <text x={cx} y={cx + 4} textAnchor="middle" fill={color} fontSize={size * 0.26} fontWeight="900">{pct}%</text>
    </svg>
  );
}

/* ── Info row ── */
function InfoRow({ label, value, field, editing, onChange }) {
  return editing ? (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 9, color: 'rgba(147,197,253,0.40)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>{label}</div>
      <input value={value || ''} onChange={e => onChange(field, e.target.value)}
        style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(59,130,246,0.09)', border: '1.5px solid rgba(96,165,250,0.22)', borderRadius: 9, padding: '8px 11px', fontSize: 13, color: '#EFF6FF', outline: 'none', fontFamily: 'inherit' }} />
    </div>
  ) : (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid rgba(96,165,250,0.06)' }}>
      <span style={{ fontSize: 10, color: 'rgba(147,197,253,0.38)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>{label}</span>
      <span style={{ fontSize: 13, color: value ? '#EFF6FF' : 'rgba(96,165,250,0.25)', fontStyle: value ? 'normal' : 'italic' }}>{value || '—'}</span>
    </div>
  );
}

/* ── Pref bento card ── */
function PrefCard({ metaKey, value, wide }) {
  const meta = PREF_META[metaKey];
  if (!meta || !value) return null;
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      gridColumn: wide ? 'span 2' : 'span 1',
      background: hov ? `${meta.color}14` : `${meta.color}09`,
      border: `1.5px solid ${hov ? meta.color + '44' : meta.color + '1F'}`,
      borderRadius: 14, padding: '14px 16px',
      display: 'flex', gap: 12, alignItems: 'flex-start',
      transition: 'all .17s',
      boxShadow: hov ? `0 6px 20px ${meta.color}15` : 'none',
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        background: `${meta.color}18`, border: `1.5px solid ${meta.color}28`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
      }}>{meta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 9, color: meta.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.9px', marginBottom: 4 }}>{meta.label}</div>
        <div style={{ fontSize: 12, color: '#EFF6FF', lineHeight: 1.5 }}>{value}</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════
export default function HomePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile]     = useState(null);
  const [prefs, setPrefs]         = useState({});
  const [loading, setLoading]     = useState(true);
  const [editing, setEditing]     = useState(false);
  const [editData, setEditData]   = useState({});
  const [saving, setSaving]       = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(null);
  const [uploading, setUploading] = useState(false);

  const filledCount   = Object.keys(PREF_META).filter(k => prefs[k]).length;
  const totalPrefs    = Object.keys(PREF_META).length;
  const completionPct = Math.round((filledCount / totalPrefs) * 100);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await userAPI.getMe();
        setProfile(data);
        setPrefs(data.preferences || {});
        setAvatarSrc(resolveAvatar(data.avatarUrl));
        setEditData({ firstName: data.firstName || '', lastName: data.lastName || '', email: data.email || '', phone: data.phone || '', ville: data.ville || '' });
      } catch {
        if (user) { setProfile(user); setPrefs(user.preferences || {}); setAvatarSrc(resolveAvatar(user.avatarUrl)); }
      } finally { setLoading(false); }
    })();
  }, []); // eslint-disable-line

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(editData);
      setProfile(res.data); setUser(res.data); setEditing(false);
    } catch { } finally { setSaving(false); }
  };

  const handleAvatarUpload = async (file) => {
    setUploading(true);
    new FileReader().onload = e => setAvatarSrc(e.target.result);
    // instant preview via FileReader
    const fr = new FileReader();
    fr.onload = e => setAvatarSrc(e.target.result);
    fr.readAsDataURL(file);
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await userAPI.uploadAvatar(form);
      // Persist: update local + global context (navbar picks this up immediately)
      const resolved = resolveAvatar(res.data.avatarUrl);
      setAvatarSrc(resolved);
      setProfile(prev => ({ ...prev, avatarUrl: res.data.avatarUrl }));
      setUser(prev => ({ ...prev, avatarUrl: res.data.avatarUrl }));
    } catch { } finally { setUploading(false); }
  };

  const roleName = profile?.role === 'STUDENT' ? 'Étudiant(e)' : profile?.role === 'WORKER' ? 'Travailleur(se)' : '';

  return (
    <AppLayout>
      <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0;transform:translateY(12px); } to { opacity:1;transform:none; } }
      `}</style>

      <Topbar
        title={`Ahlan, ${profile?.firstName || user?.firstName || 'Bienvenue'} 👋`}
        subtitle={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        actions={
          <div onClick={() => navigate('/chatbot')} style={{
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7,
            background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.22)',
            borderRadius: 11, padding: '7px 14px', transition: 'all .17s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,211,238,0.16)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(34,211,238,0.08)'}
          >
            <div style={{ width: 6, height: 6, background: '#22D3EE', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
            <span style={{ fontWeight: 700, color: '#22D3EE', fontSize: 12 }}>Assistant IA</span>
          </div>
        }
      />

      <div style={{ padding: '0 24px 40px', maxWidth: 1400, margin: '0 auto' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}><Spinner size={44} /></div>
        ) : (
          <div style={{ animation: 'fadeUp .4s ease' }}>

            {/* ── Compact identity bar ── */}
            <div style={{
              background: 'rgba(7,22,48,0.80)', border: '1px solid rgba(96,165,250,0.13)',
              borderRadius: 18, padding: '18px 24px', marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap',
              boxShadow: '0 8px 32px rgba(2,8,20,0.45)',
              position: 'relative', overflow: 'hidden',
            }}>
              {/* Subtle glow */}
              <div style={{ position: 'absolute', top: -50, right: -30, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

              <AvatarCircle
                src={avatarSrc}
                name={`${profile?.firstName || ''} ${profile?.lastName || ''}`}
                size={62}
                onUpload={handleAvatarUpload}
                uploading={uploading}
              />

              {/* Name + meta */}
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#EFF6FF', fontFamily: "'Playfair Display',serif", lineHeight: 1.2 }}>
                  {profile?.firstName} {profile?.lastName}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, flexWrap: 'wrap' }}>
                  {roleName && <span style={{ fontSize: 11, color: 'rgba(147,197,253,0.55)', background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 6, padding: '2px 8px', fontWeight: 600 }}>{roleName}</span>}
                  {profile?.ville && <span style={{ fontSize: 11, color: 'rgba(147,197,253,0.50)' }}>📍 {profile.ville}</span>}
                  {profile?.roles?.includes('ROLE_ADMIN') && <Badge label="Admin" color="#F59E0B" />}
                </div>
              </div>

              {/* Score mini */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(96,165,250,0.12)', borderRadius: 12, padding: '8px 14px' }}>
                <ScoreRing pct={completionPct} size={46} />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#EFF6FF' }}>Score IA</div>
                  <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.40)', marginTop: 1 }}>{filledCount}/{totalPrefs} préfs</div>
                  <div onClick={() => navigate('/chatbot')} style={{ marginTop: 4, fontSize: 10, color: '#22D3EE', fontWeight: 700, cursor: 'pointer' }}>
                    {filledCount < totalPrefs ? 'Compléter →' : 'Parfait ✓'}
                  </div>
                </div>
              </div>

              {/* Quick links */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { icon: '🏘️', label: 'Logements',  path: '/colocs',   color: '#3B82F6' },
                  { icon: '📋', label: 'Logement',   path: '/my-coloc', color: '#818CF8' },
                  { icon: '🔑', label: 'Mon Espace', path: '/space',    color: '#22D3EE' },
                ].map(({ icon, label, path, color }) => (
                  <div key={path} onClick={() => navigate(path)} style={{
                    display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                    background: 'rgba(7,22,48,0.60)', border: '1px solid rgba(96,165,250,0.12)',
                    borderRadius: 10, padding: '7px 13px', transition: 'all .17s', fontSize: 12, color: 'rgba(147,197,253,0.65)', fontWeight: 600,
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = color + '55'; e.currentTarget.style.color = color; e.currentTarget.style.background = color + '12'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(96,165,250,0.12)'; e.currentTarget.style.color = 'rgba(147,197,253,0.65)'; e.currentTarget.style.background = 'rgba(7,22,48,0.60)'; }}
                  >
                    <span style={{ fontSize: 14 }}>{icon}</span> {label}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Two-column layout ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: 18, alignItems: 'start' }}>

              {/* Left: Infos perso */}
              <div style={{
                background: 'rgba(7,22,48,0.75)', borderRadius: 18, padding: '20px 18px',
                border: '1px solid rgba(96,165,250,0.12)',
                boxShadow: '0 6px 28px rgba(2,8,20,0.38)',
                position: 'sticky', top: 20,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#EFF6FF' }}>Infos personnelles</div>
                  {!editing && (
                    <div onClick={() => setEditing(true)} style={{ cursor: 'pointer', fontSize: 11, color: '#60A5FA', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Modifier
                    </div>
                  )}
                </div>

                {[['Prénom','firstName'],['Nom','lastName'],['Email','email'],['Téléphone','phone'],['Ville','ville']].map(([lbl, field]) => (
                  <InfoRow key={field} label={lbl}
                    value={editing ? editData[field] : profile?.[field]}
                    field={field} editing={editing}
                    onChange={(f, v) => setEditData(p => ({ ...p, [f]: v }))} />
                ))}

                {editing && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <Btn full onClick={handleSave} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Btn>
                    <Btn variant="ghost" onClick={() => setEditing(false)}>✕</Btn>
                  </div>
                )}

                {/* Photo section */}
                <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(96,165,250,0.07)' }}>
                  <div style={{ fontSize: 9, color: 'rgba(147,197,253,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 10 }}>Photo de profil</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <AvatarCircle
                      src={avatarSrc}
                      name={`${profile?.firstName || ''} ${profile?.lastName || ''}`}
                      size={50}
                      onUpload={handleAvatarUpload}
                      uploading={uploading}
                    />
                    <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.38)', lineHeight: 1.7 }}>
                      Cliquer sur la photo<br />pour la modifier
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: AI DNA */}
              <div style={{
                background: 'rgba(7,22,48,0.75)', borderRadius: 18, padding: '22px 24px',
                border: '1px solid rgba(96,165,250,0.12)',
                boxShadow: '0 6px 32px rgba(2,8,20,0.38)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,rgba(34,211,238,0.18),rgba(99,102,241,0.14))', border: '1.5px solid rgba(34,211,238,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>🧬</div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#EFF6FF', fontFamily: "'Playfair Display',serif" }}>Votre ADN de colocation</div>
                      <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.38)', marginTop: 2 }}>
                        {filledCount === 0 ? 'Aucune préférence · démarrez la conversation IA' : `${filledCount} / ${totalPrefs} critères définis`}
                      </div>
                    </div>
                  </div>
                  <div onClick={() => navigate('/chatbot')} style={{
                    display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                    background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.18)',
                    borderRadius: 10, padding: '7px 14px', transition: 'all .17s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,211,238,0.16)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(34,211,238,0.08)'}
                  >
                    <svg width="12" height="12" fill="none" stroke="#22D3EE" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#22D3EE' }}>
                      {filledCount === 0 ? 'Démarrer' : 'Mettre à jour'}
                    </span>
                  </div>
                </div>

                {filledCount === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                    <div style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 18px', background: 'rgba(34,211,238,0.07)', border: '2px dashed rgba(34,211,238,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🧬</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#EFF6FF', marginBottom: 8 }}>Profil IA vide</div>
                    <div style={{ fontSize: 12, color: 'rgba(147,197,253,0.45)', lineHeight: 1.7, maxWidth: 340, margin: '0 auto 24px' }}>
                      Répondez aux questions de l'assistant pour définir vos critères de colocation idéaux.
                    </div>
                    <Btn onClick={() => navigate('/chatbot')}>Lancer la conversation →</Btn>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9 }}>
                    {Object.entries(PREF_META).map(([key]) =>
                      prefs[key]
                        ? <PrefCard key={key} metaKey={key} value={prefs[key]} wide={key === 'bio'} />
                        : null
                    )}
                    {filledCount < totalPrefs && (
                      <div onClick={() => navigate('/chatbot')} style={{
                        background: 'transparent', border: '1.5px dashed rgba(96,165,250,0.13)',
                        borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10,
                        cursor: 'pointer', transition: 'border-color .17s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(96,165,250,0.32)'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(96,165,250,0.13)'}
                      >
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(96,165,250,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>＋</div>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(147,197,253,0.40)' }}>{totalPrefs - filledCount} manquant{totalPrefs - filledCount > 1 ? 's' : ''}</div>
                          <div style={{ fontSize: 10, color: 'rgba(96,165,250,0.32)', marginTop: 1 }}>Via l'assistant IA</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
