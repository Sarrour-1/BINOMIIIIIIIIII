import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { ColocCard, Badge, Spinner, Btn } from '../../components/common/UI';
import { colocAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:8080';

const VILLES  = ['Ville','Tunis','Sfax','Sousse','Monastir','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Djerba'];
const BUDGETS = ['Budget','< 300 DT','300–500 DT','500–800 DT','800+ DT'];

const STATUS_META = {
  PENDING:  { label:'En attente',  color:'#F59E0B', bg:'rgba(245,158,11,0.12)',  icon:'⏳', border:'rgba(245,158,11,0.25)' },
  APPROVED: { label:'Validée',     color:'#10B981', bg:'rgba(16,185,129,0.12)',  icon:'✅', border:'rgba(16,185,129,0.25)' },
  REJECTED: { label:'Rejetée',     color:'#EF4444', bg:'rgba(239,68,68,0.12)',   icon:'❌', border:'rgba(239,68,68,0.25)'  },
};

/* ═══════════════════════════════════════════════════
   SMART MATCHING SCORE — scoring IA côté frontend
   Critères : disponibilité, budget, ville, capacité
═══════════════════════════════════════════════════ */
const BUDGET_RANGES = {
  'Moins de 300 DT': [0,   300],
  'moins de 300 DT': [0,   300],
  '300–500 DT':      [300, 500],
  '300-500 DT':      [300, 500],
  '500–800 DT':      [500, 800],
  '500-800 DT':      [500, 800],
  'Plus de 800 DT':  [800, Infinity],
  '800+ DT':         [800, Infinity],
};

const COLOCS_CAP = {
  '1 binôme (2 au total)':  2,
  '2 binômes (3 au total)': 3,
  '3 binômes (4 au total)': 4,
  '4+ binômes':             5,
};

function computeMatchScore(prefs, post) {
  if (!prefs || Object.values(prefs).every(v => !v)) return null;

  let score = 10; // base
  const breakdown = [];

  /* 1 — Disponibilité (+20) */
  if (post.disponible) {
    score += 20;
    breakdown.push({ label: 'Logement disponible', pts: 20, ok: true });
  } else {
    breakdown.push({ label: 'Logement indisponible', pts: 0, ok: false });
  }

  /* 2 — Budget (+30) */
  const range = BUDGET_RANGES[prefs.budget];
  const loyer = Number(post.loyer) || 0;
  if (range && loyer > 0) {
    const [min, max] = range;
    if (loyer >= min && loyer <= max) {
      score += 30;
      breakdown.push({ label: `Budget dans votre fourchette (${loyer} DT)`, pts: 30, ok: true });
    } else {
      const gap = loyer < min ? (min - loyer) / min : (loyer - max) / max;
      if (gap <= 0.25) {
        score += 12;
        breakdown.push({ label: `Budget légèrement hors fourchette`, pts: 12, ok: 'partial' });
      } else {
        breakdown.push({ label: `Budget hors fourchette`, pts: 0, ok: false });
      }
    }
  }

  /* 3 — Ville (+25) */
  const pv = (prefs.ville || '').toLowerCase();
  const postV = (post.ville || '').toLowerCase();
  if (pv && postV) {
    const terms = pv.replace(/\(.*?\)/g,'').split('/').map(s => s.trim()).filter(Boolean);
    const hit = terms.some(t => postV.includes(t) || t.includes(postV));
    if (hit || postV.includes(pv.split(' ')[0])) {
      score += 25;
      breakdown.push({ label: `Ville correspondante : ${post.ville}`, pts: 25, ok: true });
    } else {
      breakdown.push({ label: `Ville différente de votre recherche`, pts: 0, ok: false });
    }
  }

  /* 4 — Capacité / colocs (+15) */
  const cap = COLOCS_CAP[prefs.colocs];
  const postCap = Number(post.capacite) || 0;
  if (cap && postCap > 0) {
    if (Math.abs(postCap - cap) <= 1) {
      score += 15;
      breakdown.push({ label: `Capacité compatible (${postCap} pers.)`, pts: 15, ok: true });
    } else {
      breakdown.push({ label: `Capacité différente de votre souhait`, pts: 0, ok: false });
    }
  }

  return { score: Math.min(100, score), breakdown };
}

const scoreColor = s =>
  s >= 80 ? '#10B981' :
  s >= 65 ? '#22D3EE' :
  s >= 50 ? '#F59E0B' : '#818CF8';

const scoreLabel = s =>
  s >= 80 ? 'Excellent' :
  s >= 65 ? 'Compatible' :
  s >= 50 ? 'Moyen' : 'Faible';

/* ─── Badge score affiché sur la carte ─── */
function MatchBadge({ score }) {
  const c = scoreColor(score);
  return (
    <div style={{
      position:'absolute', top:10, left:10, zIndex:10,
      background:`${c}DD`, backdropFilter:'blur(8px)',
      borderRadius:20, padding:'4px 11px',
      fontSize:10, fontWeight:800, color:'#fff',
      display:'flex', alignItems:'center', gap:5,
      boxShadow:`0 2px 12px ${c}55`,
      border:`1px solid ${c}66`,
      letterSpacing:'.02em',
    }}>
      <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      {score}% · {scoreLabel(score)}
    </div>
  );
}

/* ─── Section score dans la modal ─── */
function ScoreSection({ matchScore }) {
  if (!matchScore) return null;
  const c = scoreColor(matchScore.score);
  const label = scoreLabel(matchScore.score);
  return (
    <div style={{
      background:'rgba(59,130,246,0.06)', border:'1px solid rgba(96,165,250,0.16)',
      borderRadius:14, padding:'14px 16px', marginBottom:18,
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
        <div style={{ fontSize:11, fontWeight:800, color:'#93C5FD', textTransform:'uppercase', letterSpacing:'.06em' }}>
          🎯 Compatibilité IA
        </div>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'baseline', gap:4 }}>
          <span style={{ fontSize:24, fontWeight:900, color:c, fontFamily:"'Playfair Display',serif", lineHeight:1 }}>
            {matchScore.score}%
          </span>
          <span style={{ fontSize:11, color:c, fontWeight:700 }}>{label}</span>
        </div>
      </div>
      {/* Barre de progression */}
      <div style={{ height:6, background:'rgba(59,130,246,0.10)', borderRadius:99, marginBottom:12, overflow:'hidden' }}>
        <div style={{
          height:'100%', width:`${matchScore.score}%`,
          background:`linear-gradient(90deg,${c}aa,${c})`,
          borderRadius:99, transition:'width .6s cubic-bezier(.22,1,.36,1)',
          boxShadow:`0 0 8px ${c}55`,
        }}/>
      </div>
      {/* Détail critères */}
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {matchScore.breakdown.map((item, i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:11 }}>
            <span style={{
              width:16, height:16, borderRadius:'50%', flexShrink:0,
              background: item.ok===true ? 'rgba(16,185,129,0.18)' : item.ok==='partial' ? 'rgba(245,158,11,0.18)' : 'rgba(239,68,68,0.12)',
              display:'flex', alignItems:'center', justifyContent:'center',
              color: item.ok===true ? '#10B981' : item.ok==='partial' ? '#F59E0B' : '#EF4444',
              fontSize:9, fontWeight:900,
            }}>
              {item.ok===true ? '✓' : item.ok==='partial' ? '~' : '✗'}
            </span>
            <span style={{ flex:1, color: item.ok ? '#EFF6FF' : 'rgba(147,197,253,0.45)' }}>{item.label}</span>
            <span style={{
              fontSize:10, fontWeight:800,
              color: item.pts > 0 ? c : 'rgba(96,165,250,0.25)',
            }}>
              {item.pts > 0 ? `+${item.pts}` : '—'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   normalizePost — mappe tous les champs MongoDB
───────────────────────────────────────── */
const normalizePost = (p) => {
  const titre       = p.Nom || p.titre || p.title || p.name || p.departement || p.emplacement || 'Sans titre';
  const description = p.Description || p.description || p.desc || '';
  const ville       = p.Region || p.ville || p.city || p.location || p.departement || p.emplacement || 'Non défini';
  const loyer       = p.Price ?? p.loyer ?? p.price ?? p.rent ?? 0;
  const superficie  = p.Superficie ?? p.superficie ?? p.area ?? 0;
  const capacite    = p.Capacite ?? p.capacite ?? p.capacity ?? 0;
  const colocataires= p.Colocataires ?? p.colocataires ?? p.chambres ?? p.occupants ?? 0;
  const nombreColoc = p.Chambres ?? p.nombreColoc ?? p.chambres ?? 0;
  const type        = p.Type || p.typeOccupant || p.typeChambre || p.type || '';

  const rawDispo  = p.Disponible ?? p.disponible ?? p.available;
  const disponible=
    rawDispo === true || rawDispo === 'oui' || rawDispo === 'Oui' ||
    rawDispo === 'true' || rawDispo == null;

  let imageUrl = p.imageURL || p.imageUrl || p.image || (Array.isArray(p.images) && p.images[0]) || null;
  if (imageUrl && !imageUrl.startsWith('http')) imageUrl = `${BASE_URL}/uploads/${imageUrl}`;
  if (!imageUrl) imageUrl = 'https://via.placeholder.com/400x300?text=Binomi';

  const proprietaire =
    (p.proprietaire?.firstName ? `${p.proprietaire.firstName} ${p.proprietaire.lastName || ''}`.trim() : null) ||
    p.proprietairePrenom || null;

  return {
    ...p, id: p.id || p._id,
    titre, description, ville, loyer, superficie, capacite, colocataires,
    nombreColoc, type, disponible, imageUrl, proprietaire,
    departement: p.departement || p.Departement || '',
    emplacement: p.emplacement || p.Emplacement || '',
    status: p.status || 'APPROVED',
  };
};

const filterByBudget = (loyer, budgetRange) => {
  if (budgetRange === 'Budget') return true;
  const n = Number(loyer);
  if (isNaN(n)) return false;
  if (budgetRange === '< 300 DT')   return n < 300;
  if (budgetRange === '300–500 DT') return n >= 300 && n <= 500;
  if (budgetRange === '500–800 DT') return n >= 500 && n <= 800;
  if (budgetRange === '800+ DT')    return n > 800;
  return true;
};

/* ═══════════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════════ */
export default function LogementsPage() {
  const [posts,      setPosts]     = useState([]);
  const [myPosts,    setMyPosts]   = useState([]);
  const [loading,    setLoading]   = useState(true);
  const [myLoading,  setMyLoading] = useState(true);
  const [ville,      setVille]     = useState('Ville');
  const [budget,     setBudget]    = useState('Budget');
  const [search,     setSearch]    = useState('');
  const [selected,   setSelected]  = useState(null);
  const [view,       setView]      = useState('grid');
  const [activeTab,  setActiveTab] = useState('tous');
  const [sortMatch,  setSortMatch] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();
  const userPrefs = user?.preferences;
  const hasPrefs  = userPrefs && Object.values(userPrefs).some(Boolean);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (ville !== 'Ville') params.ville = ville;
    if (search) params.search = search;
    colocAPI.getAll(params)
      .then(r => setPosts(r.data || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [ville, search]);

  useEffect(() => {
    if (!user) { setMyLoading(false); return; }
    setMyLoading(true);
    colocAPI.getMine()
      .then(r => setMyPosts(r.data || []))
      .catch(() => setMyPosts([]))
      .finally(() => setMyLoading(false));
  }, [user]);

  const normalizedPosts   = useMemo(() => posts.map(normalizePost),   [posts]);
  const normalizedMyPosts = useMemo(() => myPosts.map(normalizePost), [myPosts]);

  const filtered = useMemo(() => {
    const base = normalizedPosts.filter(p => {
      const q = search.toLowerCase();
      if (q && !(
        p.titre?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.ville?.toLowerCase().includes(q) ||
        p.departement?.toLowerCase().includes(q) ||
        p.emplacement?.toLowerCase().includes(q)
      )) return false;
      if (!filterByBudget(p.loyer, budget)) return false;
      return true;
    });

    if (sortMatch && hasPrefs) {
      return [...base].sort((a, b) => {
        const sa = computeMatchScore(userPrefs, a)?.score ?? 0;
        const sb = computeMatchScore(userPrefs, b)?.score ?? 0;
        return sb - sa;
      });
    }
    return base;
  }, [normalizedPosts, search, budget, sortMatch, userPrefs, hasPrefs]);

  const hasMyPosts = normalizedMyPosts.length > 0;

  return (
    <AppLayout>
      <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }`}</style>

      <Topbar
        title="Logements"
        subtitle={activeTab === 'tous'
          ? `${filtered.length} annonce${filtered.length !== 1 ? 's' : ''} disponible${filtered.length !== 1 ? 's' : ''}`
          : `${normalizedMyPosts.length} annonce${normalizedMyPosts.length !== 1 ? 's' : ''} publiée${normalizedMyPosts.length !== 1 ? 's' : ''}`
        }
        actions={
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            {/* Tri compatibilité */}
            {hasPrefs && activeTab === 'tous' && (
              <button onClick={() => setSortMatch(s => !s)}
                style={{
                  display:'flex', alignItems:'center', gap:6,
                  background: sortMatch ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.08)',
                  border:`1px solid ${sortMatch ? 'rgba(16,185,129,0.40)' : 'rgba(96,165,250,0.18)'}`,
                  borderRadius:10, padding:'7px 14px', cursor:'pointer',
                  fontSize:12, fontWeight:700,
                  color: sortMatch ? '#10B981' : 'rgba(147,197,253,0.60)',
                  transition:'all .18s',
                }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill={sortMatch ? '#10B981' : 'rgba(147,197,253,0.60)'}>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                {sortMatch ? 'Tri : Compatibilité' : 'Trier par compatibilité'}
              </button>
            )}
            {/* Vue grid/list */}
            <div style={{ display:'flex', background:'rgba(59,130,246,0.08)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:10, overflow:'hidden' }}>
              {[['grid', GridIcon], ['list', ListIcon]].map(([v, Icon]) => (
                <button key={v} onClick={() => setView(v)}
                  style={{ background: view===v ? 'rgba(34,211,238,0.2)' : 'transparent', border:'none', color: view===v ? '#22D3EE' : 'rgba(147,197,253,0.50)', padding:'8px 12px', cursor:'pointer' }}>
                  <Icon/>
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div style={{ padding:'24px 30px', flex:1 }}>

        {/* Onglets */}
        {hasMyPosts && (
          <div style={{ display:'flex', gap:4, marginBottom:20, background:'rgba(59,130,246,0.06)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:4, width:'fit-content' }}>
            {[
              { key:'tous', label:`Tous les logements (${filtered.length})` },
              { key:'mes',  label:`Mon logement (${normalizedMyPosts.length})` },
            ].map(t => (
              <div key={t.key} onClick={() => setActiveTab(t.key)}
                style={{ padding:'8px 18px', borderRadius:8, cursor:'pointer', fontSize:12,
                  fontWeight: activeTab===t.key ? 700 : 500,
                  background: activeTab===t.key ? 'rgba(34,211,238,0.15)' : 'transparent',
                  color: activeTab===t.key ? '#22D3EE' : 'rgba(147,197,253,0.50)',
                  border:`1px solid ${activeTab===t.key ? 'rgba(34,211,238,0.3)' : 'transparent'}`,
                  transition:'all .15s' }}>
                {t.label}
              </div>
            ))}
          </div>
        )}

        {/* Bannière score IA (si prefs définies) */}
        {hasPrefs && activeTab === 'tous' && !loading && filtered.length > 0 && (
          <div style={{
            display:'flex', alignItems:'center', gap:10, marginBottom:20,
            background:'linear-gradient(135deg,rgba(16,185,129,0.08),rgba(34,211,238,0.06))',
            border:'1px solid rgba(16,185,129,0.20)', borderRadius:12, padding:'11px 16px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#10B981">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <span style={{ fontSize:12, color:'#10B981', fontWeight:700 }}>
              Score de compatibilité IA activé
            </span>
            <span style={{ fontSize:12, color:'rgba(147,197,253,0.55)' }}>
              — Basé sur votre profil de colocation ({Object.values(userPrefs).filter(Boolean).length} critères)
            </span>
          </div>
        )}

        {/* ── MES ANNONCES ── */}
        {activeTab === 'mes' && (
          <div style={{ animation:'fadeUp .3s ease' }}>
            {myLoading ? (
              <div style={{ display:'flex', justifyContent:'center', padding:'60px 0' }}><Spinner size={44}/></div>
            ) : normalizedMyPosts.length === 0 ? (
              <div style={{ textAlign:'center', padding:'60px 0' }}>
                <div style={{ fontSize:36, marginBottom:12 }}>🏠</div>
                <div style={{ color:'rgba(147,197,253,0.50)' }}>Vous n'avez pas encore publié d'annonce.</div>
                <button onClick={() => navigate('/my-coloc')}
                  style={{ marginTop:16, background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'#fff', borderRadius:10, padding:'10px 22px', fontSize:13, fontWeight:700, cursor:'pointer' }}>
                  Publier une annonce
                </button>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {normalizedMyPosts.map(post => <MyPostRow key={post.id} post={post}/>)}
              </div>
            )}
          </div>
        )}

        {/* ── TOUS LES LOGEMENTS ── */}
        {activeTab === 'tous' && (
          <>
            <div style={{ background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:18, padding:'18px 20px', marginBottom:24 }}>
              <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Rechercher titre, ville, description..."
                  style={{ flex:1, minWidth:220, padding:'11px 14px', borderRadius:12, background:'rgba(59,130,246,0.08)', border:'1px solid rgba(255,255,255,0.09)', color:'#fff', outline:'none' }}/>
                <FilterSelect value={ville}  onChange={setVille}  options={VILLES}/>
                <FilterSelect value={budget} onChange={setBudget} options={BUDGETS}/>
              </div>
            </div>

            {loading ? (
              <div style={{ display:'flex', justifyContent:'center', padding:'60px 0' }}><Spinner size={44}/></div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign:'center', padding:'60px 0' }}>
                <div style={{ fontSize:40, marginBottom:12 }}>🔍</div>
                <div style={{ color:'rgba(147,197,253,0.50)', fontSize:14 }}>Aucun logement trouvé</div>
              </div>
            ) : view === 'grid' ? (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
                {filtered.map(p => {
                  const ms = hasPrefs ? computeMatchScore(userPrefs, p) : null;
                  return (
                    <div key={p.id} style={{ position:'relative' }}>
                      <ColocCard post={p} onClick={() => setSelected(p)}/>
                      {ms && <MatchBadge score={ms.score}/>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {filtered.map(p => (
                  <ListCard key={p.id} post={p} onClick={() => setSelected(p)}
                    matchScore={hasPrefs ? computeMatchScore(userPrefs, p) : null}/>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {selected && (
        <PostDetailModal
          post={selected}
          user={user}
          matchScore={hasPrefs ? computeMatchScore(userPrefs, selected) : null}
          onClose={() => setSelected(null)}
        />
      )}
    </AppLayout>
  );
}

/* ─────────────────────────────────────────
   MY POST ROW
───────────────────────────────────────── */
function MyPostRow({ post }) {
  const sm = STATUS_META[post.status] || STATUS_META.PENDING;
  const navigate = useNavigate();
  return (
    <div style={{ background:'rgba(255,255,255,0.025)', border:`1px solid ${sm.border}`, borderRadius:18, overflow:'hidden', display:'flex' }}>
      <div style={{ width:160, flexShrink:0, position:'relative' }}>
        <img src={post.imageUrl} alt={post.titre}
          onError={e => { e.target.src='https://via.placeholder.com/160x120?text=📷'; }}
          style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
        <div style={{ position:'absolute', top:8, left:8, padding:'3px 10px', borderRadius:20, fontSize:10, fontWeight:700, background:sm.bg, color:sm.color, border:`1px solid ${sm.border}`, backdropFilter:'blur(6px)' }}>
          {sm.icon} {sm.label}
        </div>
      </div>
      <div style={{ flex:1, padding:'18px 22px', display:'flex', flexDirection:'column', gap:6 }}>
        <div style={{ fontSize:16, fontWeight:800, fontFamily:"'Playfair Display',serif" }}>{post.titre}</div>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
          {post.ville && <span style={{ fontSize:12, color:'#9CA3AF' }}>📍 {post.ville}</span>}
          {post.loyer > 0 && <span style={{ fontSize:13, fontWeight:700, color:'#F59E0B' }}>{post.loyer} DT/mois</span>}
          {post.superficie > 0 && <span style={{ fontSize:12, color:'#9CA3AF' }}>📐 {post.superficie} m²</span>}
          {post.capacite > 0 && <span style={{ fontSize:12, color:'#9CA3AF' }}>👥 {post.capacite} pers. max</span>}
        </div>
        {post.status === 'PENDING' && (
          <div style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:9, padding:'9px 13px', fontSize:12 }}>
            <span style={{ color:'#F59E0B', fontWeight:600 }}>⏳ En cours d'examen par l'administrateur</span>
            <span style={{ color:'#9CA3AF' }}> — Votre annonce sera publiée dès validation.</span>
          </div>
        )}
        {post.status === 'APPROVED' && (
          <div style={{ background:'rgba(16,185,129,0.07)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:9, padding:'9px 13px', fontSize:12 }}>
            <span style={{ color:'#10B981', fontWeight:600 }}>✅ Annonce validée et visible dans la liste publique</span>
          </div>
        )}
        {post.status === 'REJECTED' && (
          <div style={{ background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:9, padding:'10px 13px', fontSize:12 }}>
            <div style={{ color:'#EF4444', fontWeight:700, marginBottom:4 }}>❌ Annonce rejetée</div>
            {post.rejectionReason && (
              <div style={{ color:'#FCA5A5', lineHeight:1.55 }}>
                <strong>Motif de l'administrateur :</strong> {post.rejectionReason}
              </div>
            )}
            <div style={{ color:'#9CA3AF', marginTop:6, fontSize:11 }}>Corrigez votre annonce et republiez-la.</div>
          </div>
        )}
        {post.createdAt && (
          <div style={{ fontSize:11, color:'#4B5563' }}>
            Soumis le {new Date(post.createdAt).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}
          </div>
        )}
        <div style={{ marginTop:'auto' }}>
          <button onClick={() => navigate('/my-coloc')}
            style={{ background:'rgba(34,211,238,0.1)', border:'1px solid rgba(34,211,238,0.25)', borderRadius:9, padding:'7px 16px', fontSize:12, color:'#22D3EE', cursor:'pointer', fontWeight:600 }}>
            ✏️ Gérer mes annonces
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MODAL DÉTAIL + CANDIDATURE
───────────────────────────────────────── */
function PostDetailModal({ post, user, matchScore, onClose }) {
  const [step,     setStep]     = useState('detail');
  const [applying, setApplying] = useState(false);
  const [error,    setError]    = useState('');

  const handleApply = async () => {
    setApplying(true); setError('');
    try {
      await colocAPI.apply(post.id);
      setStep('success');
    } catch (e) {
      setError(e.response?.data?.error || "Erreur lors de l'envoi");
    } finally { setApplying(false); }
  };

  const villeDisplay =
    (post.ville && post.ville !== 'Non défini' ? post.ville : '') ||
    post.departement || post.emplacement || 'Non défini';

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.82)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:100, padding:20 }}
      onClick={onClose}>
      <style>{`@keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }`}</style>
      <div onClick={e => e.stopPropagation()}
        style={{ background:'#071630', borderRadius:22, width:'100%', maxWidth:920, maxHeight:'90vh', overflow:'hidden', display:'flex', boxShadow:'0 40px 100px rgba(0,0,0,0.65)', animation:'modalIn .25s ease both' }}>

        {/* Image gauche */}
        <div style={{ width:'40%', flexShrink:0, position:'relative', minHeight:420 }}>
          <img src={post.imageUrl} alt={post.titre}
            onError={e => { e.target.src='https://via.placeholder.com/400x300?text=Binomi'; }}
            style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, transparent 55%, #071630)', pointerEvents:'none' }}/>
          <div style={{ position:'absolute', top:16, left:16, background: post.disponible ? 'rgba(16,185,129,0.9)' : 'rgba(239,68,68,0.9)', borderRadius:20, padding:'4px 12px', fontSize:11, fontWeight:700, color:'#fff' }}>
            {post.disponible ? '● Disponible' : '● Indisponible'}
          </div>
          {/* Score badge sur l'image de la modal */}
          {matchScore && (
            <div style={{ position:'absolute', bottom:16, left:16 }}>
              <div style={{ background:`${scoreColor(matchScore.score)}EE`, backdropFilter:'blur(8px)', borderRadius:20, padding:'5px 13px', fontSize:11, fontWeight:800, color:'#fff', display:'inline-flex', alignItems:'center', gap:5 }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                {matchScore.score}% compatible
              </div>
            </div>
          )}
        </div>

        {/* Contenu */}
        <div style={{ flex:1, padding:'28px 30px', overflowY:'auto', display:'flex', flexDirection:'column' }}>

          {/* Étape 1 : Détail */}
          {step === 'detail' && (
            <>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                <h2 style={{ fontSize:21, fontWeight:900, fontFamily:"'Playfair Display',serif", color:'#fff', lineHeight:1.25, margin:0, flex:1, paddingRight:12 }}>
                  {post.titre}
                </h2>
                <button onClick={onClose}
                  style={{ background:'rgba(96,165,250,0.14)', border:'none', color:'#9CA3AF', borderRadius:8, padding:'6px 12px', cursor:'pointer', fontSize:12 }}>✕</button>
              </div>

              <div style={{ display:'flex', gap:7, flexWrap:'wrap', marginBottom:14 }}>
                <Badge label={`📍 ${villeDisplay}`}/>
                {post.loyer > 0 ? <Badge label={`${post.loyer} DT/mois`} color="#F59E0B"/> : <Badge label="Prix sur demande" color="#6B7280"/>}
                {post.type && <Badge label={post.type}/>}
                {post.departement && post.departement !== villeDisplay && <Badge label={`🏙️ ${post.departement}`}/>}
              </div>

              {post.emplacement && (
                <div style={{ fontSize:12, color:'rgba(147,197,253,0.50)', marginBottom:12 }}>📌 {post.emplacement}</div>
              )}

              {/* ── Score de compatibilité IA ── */}
              <ScoreSection matchScore={matchScore}/>

              {post.description && (
                <p style={{ color:'#9CA3AF', fontSize:13, lineHeight:1.7, marginBottom:18 }}>{post.description}</p>
              )}

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:22 }}>
                <InfoBox label="Colocataires actuels" value={post.colocataires}/>
                <InfoBox label="Capacité max"         value={post.capacite}/>
                {post.superficie > 0 && <InfoBox label="Superficie"    value={`${post.superficie} m²`}/>}
                {post.nombreColoc > 0 && <InfoBox label="Chambres"     value={post.nombreColoc}/>}
                {post.type        && <InfoBox label="Type"              value={post.type}/>}
                {post.departement && <InfoBox label="Département"       value={post.departement}/>}
                {post.emplacement && <InfoBox label="Emplacement"       value={post.emplacement}/>}
                {post.proprietaire && <InfoBox label="Propriétaire"     value={post.proprietaire}/>}
              </div>

              <div style={{ display:'flex', gap:10, marginTop:'auto' }}>
                <Btn full onClick={() => setStep('confirm')}>Envoyer une demande</Btn>
                <Btn variant="ghost" onClick={onClose}>Fermer</Btn>
              </div>
            </>
          )}

          {/* Étape 2 : Confirmation */}
          {step === 'confirm' && (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                <button onClick={() => setStep('detail')}
                  style={{ background:'rgba(255,255,255,0.06)', border:'none', color:'#9CA3AF', borderRadius:8, padding:'6px 10px', cursor:'pointer', fontSize:13 }}>
                  ← Retour
                </button>
                <h3 style={{ fontSize:17, fontWeight:800, fontFamily:"'Playfair Display',serif", color:'#fff', margin:0 }}>
                  Confirmer votre candidature
                </h3>
              </div>
              <p style={{ color:'#9CA3AF', fontSize:12, marginBottom:16, lineHeight:1.6 }}>
                Ces informations seront transmises au propriétaire de{' '}
                <strong style={{ color:'#E8EEF4' }}>{post.titre}</strong>.
              </p>
              <div style={{ background:'rgba(59,130,246,0.06)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:16, marginBottom:12 }}>
                <div style={{ fontSize:10, color:'#22D3EE', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:12 }}>👤 Vos informations personnelles</div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                  {[['Prénom',user?.firstName],['Nom',user?.lastName],['Email',user?.email],['Téléphone',user?.phone],['Ville',user?.ville],['Université',user?.university]].map(([label,val]) => (
                    <div key={label} style={{ background:'rgba(59,130,246,0.06)', borderRadius:10, padding:'9px 12px' }}>
                      <div style={{ fontSize:10, color:'rgba(147,197,253,0.50)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:2 }}>{label}</div>
                      <div style={{ fontSize:12, color: val ? '#E8EEF4' : '#4B5563', fontWeight:500, fontStyle: val ? 'normal' : 'italic' }}>{val || 'Non renseigné'}</div>
                    </div>
                  ))}
                </div>
              </div>
              {user?.preferences && Object.values(user.preferences).some(Boolean) && (
                <div style={{ background:'rgba(34,211,238,0.05)', border:'1px solid rgba(34,211,238,0.15)', borderRadius:14, padding:16, marginBottom:12 }}>
                  <div style={{ fontSize:10, color:'#22D3EE', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:12 }}>🤖 Vos préférences de colocation</div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                    {Object.entries(user.preferences).filter(([,v]) => v).map(([k,v]) => (
                      <div key={k} style={{ background:'rgba(59,130,246,0.06)', borderRadius:9, padding:'8px 11px' }}>
                        <div style={{ fontSize:10, color:'rgba(147,197,253,0.50)', textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:2 }}>{k}</div>
                        <div style={{ fontSize:11, color:'#E8EEF4', fontWeight:600 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {error && (
                <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:10, padding:'10px 14px', fontSize:12, color:'#F87171', marginBottom:12, fontWeight:600 }}>
                  ⚠️ {error}
                </div>
              )}
              <div style={{ display:'flex', gap:10, marginTop:'auto' }}>
                <Btn full onClick={handleApply} loading={applying}>
                  {applying ? 'Envoi en cours...' : '✓ Confirmer et envoyer'}
                </Btn>
                <Btn variant="ghost" onClick={() => setStep('detail')}>Annuler</Btn>
              </div>
            </>
          )}

          {/* Étape 3 : Succès */}
          {step === 'success' && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flex:1, textAlign:'center', padding:'30px 20px' }}>
              <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,rgba(16,185,129,0.2),rgba(16,185,129,0.08))', border:'2px solid rgba(16,185,129,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, marginBottom:20 }}>✅</div>
              <h3 style={{ fontSize:20, fontWeight:800, fontFamily:"'Playfair Display',serif", color:'#fff', marginBottom:10 }}>Candidature envoyée !</h3>
              <p style={{ color:'#9CA3AF', fontSize:13, lineHeight:1.7, marginBottom:24, maxWidth:320 }}>
                Le propriétaire a reçu vos informations. Il vous contactera bientôt.
              </p>
              <Btn onClick={onClose}>Fermer</Btn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Sous-composants ─── */
function FilterSelect({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ background:'rgba(15,23,42,0.9)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'11px 14px', color:'#E5E7EB', outline:'none', cursor:'pointer' }}>
      {options.map(v => <option key={v} value={v} style={{ background:'#0F172A', color:'#E5E7EB' }}>{v}</option>)}
    </select>
  );
}

function ListCard({ post, onClick, matchScore }) {
  const [hov, setHov] = useState(false);
  const locationLabel = (post.ville && post.ville !== 'Non défini' ? post.ville : '') || post.departement || post.emplacement || '?';
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 20px',
        background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)',
        border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, cursor:'pointer', transition:'background .15s' }}>
      <div style={{ width:56, height:56, borderRadius:12, overflow:'hidden', flexShrink:0, background:'rgba(34,211,238,0.1)' }}>
        <img src={post.imageUrl} alt="" onError={e => { e.target.style.display='none'; }} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{post.titre}</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:3 }}>
          <span style={{ fontSize:11, color:'rgba(147,197,253,0.50)' }}>📍 {locationLabel}</span>
          <span style={{ fontSize:11, color:'rgba(147,197,253,0.50)' }}>👥 {post.colocataires}/{post.capacite}</span>
          {post.superficie > 0 && <span style={{ fontSize:11, color:'rgba(147,197,253,0.50)' }}>📐 {post.superficie} m²</span>}
        </div>
      </div>
      {matchScore && (
        <div style={{ display:'flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:20, background:`${scoreColor(matchScore.score)}22`, border:`1px solid ${scoreColor(matchScore.score)}44`, fontSize:10, fontWeight:800, color:scoreColor(matchScore.score) }}>
          ★ {matchScore.score}%
        </div>
      )}
      <div style={{ textAlign:'right', flexShrink:0 }}>
        {post.loyer > 0
          ? <><div style={{ fontWeight:800, color:'#F59E0B' }}>{post.loyer} DT</div><div style={{ fontSize:10, color:'rgba(147,197,253,0.50)' }}>/mois</div></>
          : <div style={{ fontSize:11, color:'rgba(147,197,253,0.50)', fontStyle:'italic' }}>Prix N/A</div>
        }
      </div>
      <div style={{ width:8, height:8, borderRadius:'50%', flexShrink:0, background: post.disponible ? '#10B981' : '#EF4444' }}/>
    </div>
  );
}

function InfoBox({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'11px 13px' }}>
      <div style={{ fontSize:10, color:'rgba(147,197,253,0.50)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3 }}>{label}</div>
      <div style={{ fontWeight:700, fontSize:13, color:'#E8EEF4' }}>{value}</div>
    </div>
  );
}

function GridIcon() { return <span style={{ fontSize:12 }}>◼</span>; }
function ListIcon() { return <span style={{ fontSize:14 }}>≡</span>; }
