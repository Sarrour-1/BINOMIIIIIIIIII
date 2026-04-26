import React, { useState, useEffect, useCallback } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import { budgetAPI } from '../../services/api';
import { useNavigate, Navigate } from 'react-router-dom';

const T = {
  navy: '#071630', steel: '#3B82F6', sky: '#60A5FA', ice: '#EFF6FF',
  glass: 'rgba(59,130,246,0.12)', glassMid: 'rgba(59,130,246,0.18)',
  border: 'rgba(59,130,246,0.22)', borderHov: 'rgba(96,165,250,0.40)',
};

const CATEGORIES = ['Loyer', 'Électricité', 'Internet', 'Eau', 'Courses', 'Ménage', 'Autre'];
const CAT_ICONS  = { Loyer:'🏠', Électricité:'⚡', Internet:'📡', Eau:'💧', Courses:'🛒', Ménage:'🧹', Autre:'📦' };
const CAT_COLORS = { Loyer:'#3B82F6', Électricité:'#F59E0B', Internet:'#60A5FA', Eau:'#22D3EE', Courses:'#10B981', Ménage:'#7F77DD', Autre:'#D4537E' };

const MEMBER_PALETTE = ['#3B82F6','#60A5FA','#22D3EE','#7F77DD','#D4537E','#F59E0B','#10B981'];
function memberColor(uid) {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = uid.charCodeAt(i) + ((h << 5) - h);
  return MEMBER_PALETTE[Math.abs(h) % MEMBER_PALETTE.length];
}

// Standard expense estimates as % of loyer
const ESTIMATES = [
  { cat: 'Électricité', pct: 0.08, label: '~8% du loyer' },
  { cat: 'Internet',    pct: 0.04, label: '~4% du loyer' },
  { cat: 'Eau',         pct: 0.05, label: '~5% du loyer' },
  { cat: 'Courses',     pct: 0.20, label: '~20% du loyer (par mois)' },
  { cat: 'Ménage',      pct: 0.03, label: '~3% du loyer' },
];


function SummaryCard({ label, value, icon, color }) {
  return (
    <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:18, padding:'20px 22px', display:'flex', alignItems:'center', gap:14 }}>
      <div style={{ width:46, height:46, borderRadius:14, background:`${color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{icon}</div>
      <div>
        <div style={{ fontSize:22, fontWeight:900, color }}>{value}</div>
        <div style={{ fontSize:12, color:T.steel }}>{label}</div>
      </div>
    </div>
  );
}

function ExpenseRow({ exp, onDelete, canDelete }) {
  const [hov, setHov] = useState(false);
  const color = memberColor(exp.paidById || '');
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px', background: hov ? T.glassMid : T.glass, border:`1px solid ${hov ? T.borderHov : T.border}`, borderRadius:14, transition:'all .15s' }}>
      <div style={{ width:38, height:38, borderRadius:11, background:`${CAT_COLORS[exp.category] || T.steel}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
        {CAT_ICONS[exp.category] || '📦'}
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:700, color:T.ice, marginBottom:3 }}>{exp.label}</div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <span style={{ fontSize:11, color:T.steel }}>{exp.date}</span>
          <span style={{ fontSize:10, background:T.glass, border:`1px solid ${T.border}`, borderRadius:6, padding:'1px 7px', color:T.sky }}>{exp.category}</span>
        </div>
      </div>
      <div style={{ textAlign:'right', display:'flex', alignItems:'center', gap:12 }}>
        <div>
          <div style={{ fontSize:16, fontWeight:800, color:T.ice }}>{exp.amount?.toFixed(2)} DT</div>
          <div style={{ display:'flex', alignItems:'center', gap:4, justifyContent:'flex-end', marginTop:3 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', background:color }} />
            <span style={{ fontSize:11, color:T.steel }}>{exp.paidByName}</span>
          </div>
        </div>
        {canDelete && (
          <button onClick={() => onDelete(exp.id)} title="Supprimer"
            style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)', color:'#EF4444', borderRadius:8, width:30, height:30, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0, transition:'all .15s', opacity: hov ? 1 : 0.6 }}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default function BudgetPage() {
  const { user } = useAuth();
  const { space } = useSpace();
  const [expenses,   setExpenses]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [modal,      setModal]      = useState(false);
  const [filterCat,  setFilterCat]  = useState('Toutes');
  const [activeTab,  setActiveTab]  = useState('depenses'); // 'depenses' | 'proposition'
  const [form, setForm] = useState({ label:'', amount:'', category:'Loyer', paidById:'', splitAmong:[] });

  if (!space) return <Navigate to="/space" replace />;

  const spaceId   = space.id;
  const loyer     = space.loyer || 0;
  const members   = Object.entries(space.memberNames || {}).map(([id, name]) => ({ id, name }));
  const allMemberIds = members.map(m => m.id);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await budgetAPI.getAll(spaceId);
      setExpenses(res.data || []);
    } catch { setExpenses([]); }
    finally { setLoading(false); }
  }, [spaceId]);

  useEffect(() => { load(); }, [load]);

  // Init form defaults when modal opens
  const openModal = () => {
    setForm({ label:'', amount:'', category:'Loyer', paidById: user?.id || '', splitAmong: allMemberIds });
    setModal(true);
  };

  const handleAdd = async () => {
    if (!form.label || !form.amount) return;
    const paidByMember = members.find(m => m.id === form.paidById);
    try {
      await budgetAPI.create({
        spaceId,
        label:       form.label,
        amount:      parseFloat(form.amount),
        category:    form.category,
        paidById:    form.paidById,
        paidByName:  paidByMember?.name || '',
        splitAmong:  form.splitAmong.length > 0 ? form.splitAmong : allMemberIds,
        date:        new Date().toISOString().slice(0, 10),
      });
      setModal(false);
      await load();
    } catch (e) {
      alert(e?.response?.data?.message || 'Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette dépense ?')) return;
    try {
      await budgetAPI.delete(id, spaceId);
      await load();
    } catch {}
  };

  const filtered = filterCat === 'Toutes' ? expenses : expenses.filter(e => e.category === filterCat);
  const total    = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  // Balances: per member
  const balances = members.map(m => {
    const paid = expenses.filter(e => e.paidById === m.id).reduce((s, e) => s + (e.amount || 0), 0);
    const owed = expenses.reduce((s, e) => {
      const split = e.splitAmong || allMemberIds;
      return split.includes(m.id) ? s + (e.amount || 0) / split.length : s;
    }, 0);
    return { ...m, paid, owed, balance: paid - owed };
  });

  // Category breakdown
  const byCategory = CATEGORIES.map(c => ({
    cat: c,
    total: expenses.filter(e => e.category === c).reduce((s, e) => s + (e.amount || 0), 0),
  })).filter(x => x.total > 0);

  // Smart proposal
  const royerPerMember = members.length > 0 ? loyer / members.length : loyer;
  const proposal = ESTIMATES.map(est => ({
    ...est,
    total: Math.round(loyer * est.pct),
    perPerson: Math.round((loyer * est.pct) / Math.max(members.length, 1)),
  }));
  const proposalTotal = Math.round(loyer + proposal.reduce((s, e) => s + e.total, 0));

  return (
    <AppLayout>
      <Topbar
        title="Budget"
        subtitle={`${space.postTitre || 'Ma Colocation'} · ${members.length} membre${members.length > 1 ? 's' : ''}`}
        actions={
          <button onClick={openModal}
            style={{ background:'linear-gradient(135deg,#3B82F6,#60A5FA)', border:'none', color:T.navy, borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:800, cursor:'pointer' }}>
            + Ajouter une dépense
          </button>
        }
      />

      <div style={{ padding:'24px 30px', flex:1, overflow:'auto' }}>

        {/* Summary cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
          <SummaryCard label="Total dépenses" value={`${total.toFixed(0)} DT`} icon="💰" color={T.steel} />
          <SummaryCard label="Par personne" value={`${members.length > 0 ? (total / members.length).toFixed(0) : 0} DT`} icon="👤" color={T.sky} />
          <SummaryCard label="Loyer mensuel" value={loyer > 0 ? `${loyer} DT` : 'Non défini'} icon="🏠" color="#60A5FA" />
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, marginBottom:20, background:T.glass, border:`1px solid ${T.border}`, borderRadius:12, padding:4, width:'fit-content' }}>
          {[{ key:'depenses', label:'Dépenses' }, { key:'proposition', label:'💡 Proposition budget' }].map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              style={{ background: activeTab === t.key ? 'linear-gradient(135deg,#3B82F6,#2563EB)' : 'transparent', border:'none', color: activeTab === t.key ? '#fff' : T.sky, borderRadius:9, padding:'8px 18px', fontSize:13, fontWeight:700, cursor:'pointer', transition:'all .18s' }}>
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'depenses' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:18 }}>

            {/* Expense list */}
            <div>
              <div style={{ display:'flex', gap:7, marginBottom:16, flexWrap:'wrap' }}>
                {['Toutes', ...CATEGORIES].map(c => (
                  <button key={c} onClick={() => setFilterCat(c)}
                    style={{ background: filterCat === c ? T.glassMid : T.glass, border:`1px solid ${filterCat === c ? T.borderHov : T.border}`, color: filterCat === c ? T.ice : T.sky, borderRadius:20, padding:'5px 14px', fontSize:11, fontWeight: filterCat === c ? 700 : 400, cursor:'pointer', transition:'all .15s' }}>
                    {c}
                  </button>
                ))}
              </div>

              {loading ? (
                <div style={{ textAlign:'center', padding:60, color:T.steel }}>Chargement...</div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px 0', color:T.steel }}>
                  <div style={{ fontSize:36, marginBottom:12 }}>🧾</div>
                  <div style={{ fontSize:14 }}>Aucune dépense enregistrée</div>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {filtered.map(exp => (
                    <ExpenseRow key={exp.id} exp={exp} onDelete={handleDelete} canDelete={exp.paidById === user?.id} />
                  ))}
                </div>
              )}
            </div>

            {/* Right panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

              {/* Balances */}
              <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:18, padding:'18px 20px' }}>
                <div style={{ fontSize:14, fontWeight:800, fontFamily:"'Playfair Display',serif", color:T.ice, marginBottom:14 }}>Soldes</div>
                {balances.map(b => {
                  const color = memberColor(b.id);
                  return (
                    <div key={b.id} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                      <div style={{ width:32, height:32, borderRadius:'50%', background:`${color}22`, border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color, flexShrink:0 }}>
                        {b.name.slice(0,2).toUpperCase()}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12, fontWeight:700, color:T.ice }}>{b.name}</div>
                        <div style={{ fontSize:10, color:T.steel }}>Payé {b.paid.toFixed(0)} · Doit {b.owed.toFixed(0)} DT</div>
                      </div>
                      <div style={{ fontSize:13, fontWeight:800, color: b.balance >= 0 ? '#10B981' : '#EF4444' }}>
                        {b.balance >= 0 ? '+' : ''}{b.balance.toFixed(0)} DT
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Category breakdown */}
              {byCategory.length > 0 && (
                <div style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:18, padding:'18px 20px' }}>
                  <div style={{ fontSize:14, fontWeight:800, fontFamily:"'Playfair Display',serif", color:T.ice, marginBottom:14 }}>Répartition</div>
                  {byCategory.map(({ cat, total: catTotal }) => (
                    <div key={cat} style={{ marginBottom:12 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                        <span style={{ fontSize:12, color:T.sky }}>{CAT_ICONS[cat]} {cat}</span>
                        <span style={{ fontSize:12, fontWeight:700, color:T.ice }}>{catTotal.toFixed(0)} DT</span>
                      </div>
                      <div style={{ height:6, background:'rgba(59,130,246,0.15)', borderRadius:4, overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${total > 0 ? (catTotal/total)*100 : 0}%`, background:`linear-gradient(90deg,${CAT_COLORS[cat] || T.steel},${T.sky})`, borderRadius:4, transition:'width .5s' }} />
                      </div>
                      <div style={{ fontSize:10, color:T.steel, marginTop:3 }}>{total > 0 ? Math.round((catTotal/total)*100) : 0}%</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'proposition' && (
          <div style={{ maxWidth:700 }}>
            {loyer <= 0 && (
              <div style={{ background:'rgba(245,158,11,0.12)', border:'1px solid rgba(245,158,11,0.30)', borderRadius:14, padding:'14px 18px', marginBottom:20, color:'#F59E0B', fontSize:13 }}>
                ⚠️ Le loyer de votre annonce n'est pas disponible — les estimations ci-dessous sont basées sur un loyer saisi manuellement.
              </div>
            )}

            {/* Loyer row */}
            <div style={{ background:T.glassMid, border:`1px solid ${T.borderHov}`, borderRadius:16, padding:'18px 22px', marginBottom:14, display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ fontSize:28, flexShrink:0 }}>🏠</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:800, color:T.ice }}>Loyer mensuel</div>
                <div style={{ fontSize:12, color:T.sky, marginTop:2 }}>Fixé par l'annonce · partagé entre {members.length} membre{members.length > 1 ? 's' : ''}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:20, fontWeight:900, color:T.ice }}>{loyer.toFixed(0)} DT</div>
                <div style={{ fontSize:12, color:T.sky }}>≈ {royerPerMember.toFixed(0)} DT / pers.</div>
              </div>
            </div>

            {/* Other estimates */}
            {proposal.map(item => (
              <div key={item.cat} style={{ background:T.glass, border:`1px solid ${T.border}`, borderRadius:14, padding:'14px 18px', marginBottom:10, display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ fontSize:22, flexShrink:0 }}>{CAT_ICONS[item.cat]}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:T.ice }}>{item.cat}</div>
                  <div style={{ fontSize:11, color:T.steel, marginTop:2 }}>{item.label}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:16, fontWeight:800, color:T.sky }}>~{item.total} DT</div>
                  <div style={{ fontSize:11, color:T.steel }}>~{item.perPerson} DT / pers.</div>
                </div>
              </div>
            ))}

            {/* Total */}
            <div style={{ background:'linear-gradient(135deg,rgba(59,130,246,0.28),rgba(96,165,250,0.18))', border:`1.5px solid ${T.borderHov}`, borderRadius:16, padding:'20px 22px', marginTop:16, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:16, fontWeight:900, color:T.ice, fontFamily:"'Playfair Display',serif" }}>Budget mensuel estimé</div>
                <div style={{ fontSize:12, color:T.sky, marginTop:4 }}>Loyer + charges courantes</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:26, fontWeight:900, color:T.ice }}>{proposalTotal} DT</div>
                <div style={{ fontSize:13, color:T.sky }}>≈ {Math.round(proposalTotal / Math.max(members.length, 1))} DT / pers.</div>
              </div>
            </div>

            
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(7,22,48,0.80)', backdropFilter:'blur(10px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }}
          onClick={() => setModal(false)}>
          <div style={{ background:'rgba(7,22,48,0.97)', border:`1px solid ${T.borderHov}`, backdropFilter:'blur(24px)', borderRadius:20, padding:'28px', width:460, maxWidth:'95vw' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:18, fontWeight:900, fontFamily:"'Playfair Display',serif", color:T.ice, marginBottom:22 }}>Nouvelle dépense</div>

            {/* Label */}
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Description</label>
              <input value={form.label} onChange={e => setForm(x => ({ ...x, label: e.target.value }))}
                placeholder="Ex: Facture STEG Avril..."
                style={{ width:'100%', background:T.glass, border:`1px solid ${T.border}`, borderRadius:10, padding:'10px 13px', fontSize:13, color:T.ice, outline:'none', boxSizing:'border-box' }}
                onFocus={e => e.target.style.borderColor = T.sky} onBlur={e => e.target.style.borderColor = T.border} />
            </div>

            {/* Amount */}
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Montant (DT)</label>
              <input type="number" value={form.amount} onChange={e => setForm(x => ({ ...x, amount: e.target.value }))}
                placeholder="0.00"
                style={{ width:'100%', background:T.glass, border:`1px solid ${T.border}`, borderRadius:10, padding:'10px 13px', fontSize:13, color:T.ice, outline:'none', boxSizing:'border-box' }}
                onFocus={e => e.target.style.borderColor = T.sky} onBlur={e => e.target.style.borderColor = T.border} />
            </div>

            {/* Category */}
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Catégorie</label>
              <select value={form.category} onChange={e => setForm(x => ({ ...x, category: e.target.value }))}
                style={{ width:'100%', background:'rgba(7,22,48,0.90)', border:`1px solid ${T.border}`, borderRadius:10, padding:'10px 13px', fontSize:13, color:T.ice, outline:'none' }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
              </select>
            </div>

            {/* Paid by */}
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Payé par</label>
              <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
                {members.map(m => {
                  const active = form.paidById === m.id;
                  const color  = memberColor(m.id);
                  return (
                    <button key={m.id} onClick={() => setForm(x => ({ ...x, paidById: m.id }))}
                      style={{ flex:1, minWidth:90, background: active ? `${color}22` : T.glass, border:`1px solid ${active ? color : T.border}`, color: active ? color : T.sky, borderRadius:10, padding:'8px', fontSize:12, fontWeight:700, cursor:'pointer', transition:'all .15s' }}>
                      {m.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split among */}
            <div style={{ marginBottom:18 }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:T.steel, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Partagé entre</label>
              <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
                {members.map(m => {
                  const checked = form.splitAmong.includes(m.id);
                  const color   = memberColor(m.id);
                  const toggle  = () => setForm(x => ({
                    ...x,
                    splitAmong: checked
                      ? x.splitAmong.filter(id => id !== m.id)
                      : [...x.splitAmong, m.id],
                  }));
                  return (
                    <button key={m.id} onClick={toggle}
                      style={{ flex:1, minWidth:90, background: checked ? `${color}22` : T.glass, border:`1px solid ${checked ? color : T.border}`, color: checked ? color : T.sky, borderRadius:10, padding:'8px', fontSize:12, fontWeight:700, cursor:'pointer', transition:'all .15s', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
                      {checked ? '✓' : ''} {m.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
              <button onClick={() => setModal(false)}
                style={{ background:T.glass, border:`1px solid ${T.border}`, color:T.sky, borderRadius:10, padding:'9px 18px', fontSize:13, cursor:'pointer' }}>
                Annuler
              </button>
              <button onClick={handleAdd} disabled={!form.label || !form.amount}
                style={{ background:'linear-gradient(135deg,#3B82F6,#60A5FA)', border:'none', color:T.navy, borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:800, cursor: form.label && form.amount ? 'pointer' : 'default', opacity: form.label && form.amount ? 1 : 0.6 }}>
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
