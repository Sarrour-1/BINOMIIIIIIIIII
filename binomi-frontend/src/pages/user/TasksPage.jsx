import React, { useState, useEffect, useMemo } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Spinner } from '../../components/common/UI';
import { taskAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import { Navigate } from 'react-router-dom';

const COLORS = ['#1D9E75','#D4537E','#378ADD','#BA7517','#D85A30','#7F77DD'];

/* ─────────────────────────────────────────
   AI TASK SUGGESTION ENGINE
───────────────────────────────────────── */
function generateSuggestions(members, existingTitles = []) {
  const now   = new Date();
  const day   = now.getDate();
  const dow   = now.getDay();          // 0=Sun
  const month = now.getMonth() + 1;   // 1-12

  const season =
    month >= 3 && month <= 5 ? 'spring' :
    month >= 6 && month <= 8 ? 'summer' :
    month >= 9 && month <= 11 ? 'autumn' : 'winter';

  const isWeekend = dow === 0 || dow === 6;

  const pool = [];

  // ── Finance ────────────────────────────
  if (day <= 7) {
    pool.push({
      id: 'loyer', icon: '💳', category: 'finance',
      title: 'Payer le loyer',
      reason: day <= 3 ? 'Début de mois — paiement urgent' : 'Rappel de loyer en début de mois',
    });
  }
  if (day >= 25) {
    pool.push({
      id: 'factures', icon: '📄', category: 'finance',
      title: 'Régler les factures communes',
      reason: 'Fin de mois — clôture des charges',
    });
  }

  // ── Seasonal ───────────────────────────
  if (season === 'spring') {
    pool.push({
      id: 'vitres', icon: '🪟', category: 'cleaning',
      title: 'Nettoyer les vitres',
      reason: 'Grand nettoyage de printemps recommandé',
    });
    pool.push({
      id: 'clim', icon: '❄️', category: 'maintenance',
      title: 'Vérifier la climatisation',
      reason: 'Entretien avant l\'arrivée de l\'été',
    });
  } else if (season === 'summer') {
    pool.push({
      id: 'plantes', icon: '🌿', category: 'maintenance',
      title: 'Arroser les plantes',
      reason: 'Chaleur estivale — arrosage régulier nécessaire',
    });
    pool.push({
      id: 'ventilo', icon: '💨', category: 'maintenance',
      title: 'Nettoyer le ventilateur',
      reason: 'Entretien estival recommandé',
    });
  } else if (season === 'autumn') {
    pool.push({
      id: 'chauffage', icon: '🔥', category: 'maintenance',
      title: 'Vérifier le chauffage',
      reason: 'Préparation avant l\'hiver',
    });
    pool.push({
      id: 'feuilles', icon: '🍂', category: 'outdoor',
      title: 'Ramasser les feuilles',
      reason: 'Entretien automnal du jardin',
    });
  } else {
    pool.push({
      id: 'radiateurs', icon: '🌡️', category: 'maintenance',
      title: 'Purger les radiateurs',
      reason: 'Entretien hivernal — améliore l\'efficacité',
    });
  }

  // ── Weekly recurring ───────────────────
  pool.push({
    id: 'menage', icon: '🧹', category: 'cleaning', rotation: true,
    title: 'Grand ménage',
    reason: isWeekend ? 'Week-end idéal pour le grand nettoyage' : 'Tâche hebdomadaire recommandée',
  });
  pool.push({
    id: 'poubelles', icon: '🗑️', category: 'recurring', rotation: true,
    title: 'Sortir les poubelles',
    reason: 'Rappel de collecte hebdomadaire',
  });
  pool.push({
    id: 'courses', icon: '🛒', category: 'shopping', rotation: true,
    title: 'Faire les courses communes',
    reason: 'Réapprovisionnement en produits ménagers',
  });
  pool.push({
    id: 'cuisine', icon: '🍽️', category: 'cleaning', rotation: true,
    title: 'Nettoyer la cuisine',
    reason: 'Entretien hebdomadaire de la cuisine',
  });
  pool.push({
    id: 'sdb', icon: '🚿', category: 'cleaning', rotation: true,
    title: 'Nettoyer la salle de bain',
    reason: 'Entretien régulier recommandé',
  });
  pool.push({
    id: 'aspirateur', icon: '🫧', category: 'cleaning', rotation: true,
    title: 'Passer l\'aspirateur',
    reason: 'Nettoyage des sols recommandé cette semaine',
  });

  // ── Filter already existing ────────────
  const existSet = new Set(existingTitles.map(t => t.toLowerCase()));
  const filtered = pool.filter(s => !existSet.has(s.title.toLowerCase()));

  // ── Assign rotation members ────────────
  let rotIdx = 0;
  return filtered.map(s => {
    let assignedTo = null;
    if (s.rotation && members.length > 0) {
      assignedTo = members[rotIdx % members.length];
      rotIdx++;
    }
    return { ...s, assignedTo };
  });
}

/* ─────────────────────────────────────────
   CATEGORY COLOURS
───────────────────────────────────────── */
const CAT_COLOR = {
  finance:     '#22D3EE',
  cleaning:    '#1D9E75',
  maintenance: '#BA7517',
  recurring:   '#7F77DD',
  shopping:    '#D4537E',
  outdoor:     '#378ADD',
};

/* ─────────────────────────────────────────
   SUGGESTIONS PANEL
───────────────────────────────────────── */
function SuggestionsPanel({ suggestions, onAdd, onClose }) {
  if (!suggestions.length) return (
    <div style={{ background:'rgba(34,211,238,0.04)', border:'1px solid rgba(34,211,238,0.2)', borderRadius:16, padding:'18px 20px', marginBottom:20 }}>
      <div style={{ fontSize:13, color:'rgba(147,197,253,0.55)', textAlign:'center' }}>
        ✨ Toutes les suggestions ont déjà été ajoutées !
      </div>
    </div>
  );

  return (
    <div style={{ background:'rgba(34,211,238,0.04)', border:'1px solid rgba(34,211,238,0.2)', borderRadius:16, padding:'18px 20px', marginBottom:20 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        <span style={{ fontSize:13, fontWeight:700, color:'#22D3EE' }}>Suggestions IA</span>
        <span style={{ fontSize:11, color:'rgba(147,197,253,0.45)', marginLeft:'auto' }}>Contexte : saison · roulement · habitudes</span>
        <button onClick={onClose} style={{ background:'none', border:'none', color:'#6B7280', cursor:'pointer', padding:'0 4px', fontSize:16, lineHeight:1 }}>×</button>
      </div>

      {/* Suggestion chips */}
      <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
        {suggestions.map(s => (
          <div key={s.id} style={{
            display:'flex', alignItems:'center', gap:10,
            background:'rgba(255,255,255,0.03)',
            border:`1px solid rgba(255,255,255,0.06)`,
            borderLeft:`3px solid ${CAT_COLOR[s.category] || '#22D3EE'}`,
            borderRadius:10, padding:'10px 12px',
          }}>
            <span style={{ fontSize:18, flexShrink:0 }}>{s.icon}</span>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, fontWeight:600, color:'#EFF6FF' }}>{s.title}</div>
              <div style={{ fontSize:11, color:'rgba(147,197,253,0.50)', marginTop:2 }}>{s.reason}</div>
              {s.assignedTo && (
                <div style={{ fontSize:10, color:'#6B7280', marginTop:2 }}>
                  Roulement → <span style={{ color: s.assignedTo.color }}>{s.assignedTo.firstName} {s.assignedTo.lastName}</span>
                </div>
              )}
            </div>
            <button onClick={() => onAdd(s)} style={{
              background:'rgba(34,211,238,0.12)', border:'1px solid rgba(34,211,238,0.30)',
              color:'#22D3EE', borderRadius:8, padding:'5px 13px',
              fontSize:11, fontWeight:700, cursor:'pointer', flexShrink:0,
              transition:'background .15s',
            }}>
              + Ajouter
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function TasksPage() {
  const { user } = useAuth();
  const { space } = useSpace();
  const houseId = space?.id;

  if (!space) return <Navigate to="/space" replace />;

  const members = Object.entries(space?.memberNames || {}).map(([id, fullName]) => {
    const parts = fullName.trim().split(' ');
    return {
      id,
      firstName: parts[0] || '',
      lastName:  parts.slice(1).join(' ') || '',
      color: COLORS[Object.keys(space.memberNames).indexOf(id) % COLORS.length],
    };
  });

  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null);
  const [form,    setForm]    = useState({ title:'', dueDate:'', assignedToId:'all', assignedToColor:'#888780' });
  const [filter,  setFilter]  = useState('all');
  const [aiOpen,  setAiOpen]  = useState(false);

  useEffect(() => { loadAll(); }, [houseId]);

  const loadAll = () => {
    setLoading(true);
    taskAPI.getAll(houseId)
      .then(r => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  const openAdd = () => {
    setForm({ title:'', dueDate:'', assignedToId:'all', assignedToColor:'#888780' });
    setModal({ mode: 'add' });
  };

  const openEdit = (task) => {
    setForm({
      title:           task.title,
      dueDate:         task.dueDate || '',
      assignedToId:    task.assignedToId || 'all',
      assignedToColor: task.assignedToColor || '#888780',
    });
    setModal({ mode: 'edit', task });
  };

  const addSuggestion = (s) => {
    const due = new Date();
    due.setDate(due.getDate() + 7);
    const dueStr = due.toISOString().split('T')[0];

    setForm({
      title:           s.title,
      dueDate:         dueStr,
      assignedToId:    s.assignedTo?.id || 'all',
      assignedToColor: s.assignedTo?.color || '#888780',
    });
    setModal({ mode: 'add' });
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = { ...form, houseId };
    if (modal.mode === 'add') {
      const r = await taskAPI.create(payload);
      setTasks(t => [r.data, ...t]);
    } else {
      const r = await taskAPI.update(modal.task.id, payload);
      setTasks(t => t.map(x => x.id === modal.task.id ? r.data : x));
    }
    setModal(null);
  };

  const toggle = async (id) => {
    const r = await taskAPI.toggle(id);
    setTasks(t => t.map(x => x.id === id ? r.data : x));
  };

  const remove = async (id) => {
    await taskAPI.delete(id);
    setTasks(t => t.filter(x => x.id !== id));
    if (modal) setModal(null);
  };

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const filtered = tasks.filter(t =>
    filter === 'all'     ? true :
    filter === 'pending' ? !t.done :
    t.done
  );

  const pending = tasks.filter(t => !t.done).length;
  const done    = tasks.filter(t =>  t.done).length;

  const suggestions = useMemo(
    () => generateSuggestions(members, tasks.map(t => t.title)),
    [tasks, space?.memberNames]
  );

  return (
    <AppLayout>
      <Topbar
        title="Tâches"
        subtitle={`${pending} en attente · ${done} terminées`}
        actions={
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={() => setAiOpen(v => !v)} style={{
              background: aiOpen ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${aiOpen ? 'rgba(34,211,238,0.4)' : 'rgba(255,255,255,0.12)'}`,
              color: aiOpen ? '#22D3EE' : '#9CA3AF',
              borderRadius:10, padding:'9px 15px', fontSize:12, fontWeight:700, cursor:'pointer',
              display:'flex', alignItems:'center', gap:6, transition:'all .18s',
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              Suggestions IA
              {suggestions.length > 0 && (
                <span style={{ background:'rgba(34,211,238,0.25)', color:'#22D3EE', borderRadius:20, padding:'1px 7px', fontSize:10, fontWeight:900 }}>
                  {suggestions.length}
                </span>
              )}
            </button>
            <button onClick={openAdd} style={btnStyle}>
              + Nouvelle tâche
            </button>
          </div>
        }
      />

      <div style={{ padding:'24px 30px', flex:1 }}>

        {/* AI Suggestions Panel */}
        {aiOpen && (
          <SuggestionsPanel
            suggestions={suggestions}
            onAdd={addSuggestion}
            onClose={() => setAiOpen(false)}
          />
        )}

        {/* Filter tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:22 }}>
          {[['all','Toutes'],['pending','En attente'],['done','Terminées']].map(([k,label]) => (
            <button key={k} onClick={() => setFilter(k)}
              style={{ background: filter===k ? 'rgba(34,211,238,0.15)':'rgba(255,255,255,0.04)', border:`1px solid ${filter===k ? 'rgba(34,211,238,0.4)':'rgba(255,255,255,0.08)'}`, color: filter===k ? '#22D3EE':'#9CA3AF', borderRadius:10, padding:'7px 16px', fontSize:12, fontWeight: filter===k ? 700:400, cursor:'pointer', transition:'all .18s' }}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}><Spinner size={40}/></div>
        ) : filtered.length === 0 ? (
          <EmptyState onAdd={openAdd} onAI={() => setAiOpen(true)} filter={filter} hasSuggestions={suggestions.length > 0}/>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {filtered.map(task => (
              <TaskRow key={task.id} task={task} onToggle={toggle} onEdit={openEdit} onDelete={remove}/>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <ModalOverlay onClose={() => setModal(null)}>
          <div style={modalCard}>
            <div style={modalTitle}>{modal.mode==='add' ? 'Nouvelle tâche' : 'Modifier la tâche'}</div>

            <form onSubmit={save}>
              <FieldGroup label="Titre">
                <input value={form.title} onChange={e=>setField('title',e.target.value)}
                  placeholder="Ex: Faire le ménage, Sortir les poubelles..."
                  required style={inputStyle}/>
              </FieldGroup>

              <FieldGroup label="Assigné à">
                <select value={form.assignedToId} onChange={e=>{
                  const v = e.target.value;
                  const m = members.find(x=>x.id===v);
                  setField('assignedToId', v);
                  setField('assignedToColor', v==='all'?'#888780': (m?.color||'#1D9E75'));
                }} style={inputStyle}>
                  <option value="all">Toute la maison</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Couleur du membre">
                <div style={{ display:'flex', gap:8, marginTop:4 }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setField('assignedToColor', c)}
                      style={{ width:24, height:24, borderRadius:'50%', background:c, cursor:'pointer',
                        border:`2px solid ${form.assignedToColor===c ? '#fff':'transparent'}`,
                        transition:'border .15s' }}/>
                  ))}
                </div>
              </FieldGroup>

              <FieldGroup label="Date limite (optionnel)">
                <input type="date" value={form.dueDate} onChange={e=>setField('dueDate',e.target.value)} style={inputStyle}/>
              </FieldGroup>

              <div style={{ display:'flex', gap:8, marginTop:20, justifyContent:'flex-end' }}>
                {modal.mode==='edit' && (
                  <button type="button" onClick={() => remove(modal.task.id)}
                    style={{ ...cancelBtn, border:'1px solid rgba(239,68,68,0.4)', color:'#EF4444' }}>
                    Supprimer
                  </button>
                )}
                <button type="button" onClick={() => setModal(null)} style={cancelBtn}>Annuler</button>
                <button type="submit" style={saveBtn}>Enregistrer</button>
              </div>
            </form>
          </div>
        </ModalOverlay>
      )}
    </AppLayout>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px',
        background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)',
        border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, transition:'all .18s' }}>

      {/* Checkbox */}
      <div onClick={() => onToggle(task.id)}
        style={{ width:20, height:20, borderRadius:6, border:`1.5px solid ${task.done ? '#22D3EE':'rgba(255,255,255,0.25)'}`,
          background: task.done ? '#22D3EE':'transparent', display:'flex', alignItems:'center', justifyContent:'center',
          cursor:'pointer', flexShrink:0, transition:'all .15s' }}>
        {task.done && <svg width="11" height="11" viewBox="0 0 11 11"><path d="M2 5.5l2.5 2.5 5-5" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>

      {/* Title */}
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:500, color: task.done ? '#6B7280':'#fff',
          textDecoration: task.done ? 'line-through':'none', transition:'color .15s' }}>
          {task.title}
        </div>
        {task.dueDate && (
          <div style={{ fontSize:11, color:'#6B7280', marginTop:2 }}>Échéance : {task.dueDate}</div>
        )}
      </div>

      {/* Assignee badge */}
      {task.assignedToName && (
        <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.05)', borderRadius:20, padding:'4px 10px 4px 5px' }}>
          <div style={{ width:18, height:18, borderRadius:'50%', background:task.assignedToColor||'#888',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:'white' }}>
            {(task.assignedToName||'').slice(0,2).toUpperCase()}
          </div>
          <span style={{ fontSize:11, color:'#9CA3AF' }}>{task.assignedToName}</span>
        </div>
      )}

      {/* Actions */}
      {hov && (
        <div style={{ display:'flex', gap:6 }}>
          <IconBtn title="Modifier" onClick={() => onEdit(task)}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </IconBtn>
          <IconBtn title="Supprimer" onClick={() => onDelete(task.id)} danger>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
          </IconBtn>
        </div>
      )}
    </div>
  );
}

function EmptyState({ onAdd, onAI, filter, hasSuggestions }) {
  return (
    <div style={{ textAlign:'center', padding:'60px 0', color:'#6B7280' }}>
      <div style={{ fontSize:16, fontWeight:600, marginBottom:6, color:'#9CA3AF' }}>
        {filter==='done' ? 'Aucune tâche terminée pour l\'instant' :
         filter==='pending' ? 'Aucune tâche en attente' :
         'Aucune tâche pour l\'instant'}
      </div>
      {filter !== 'done' && (
        <div style={{ display:'flex', gap:10, justifyContent:'center', marginTop:16 }}>
          <button onClick={onAdd} style={saveBtn}>+ Ajouter une tâche</button>
          {hasSuggestions && (
            <button onClick={onAI} style={{ ...cancelBtn, borderColor:'rgba(34,211,238,0.3)', color:'#22D3EE' }}>
              ✨ Voir les suggestions IA
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ModalOverlay({ children, onClose }) {
  return (
    <div onClick={onClose}
      style={{ position:'fixed', inset:0, background:'rgba(17,25,35,0.85)', backdropFilter:'blur(8px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e=>e.stopPropagation()}>{children}</div>
    </div>
  );
}

function FieldGroup({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6 }}>{label}</label>
      {children}
    </div>
  );
}

function IconBtn({ children, onClick, danger, title }) {
  const [hov, setHov] = useState(false);
  return (
    <button title={title} onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ background: hov ? (danger?'rgba(239,68,68,0.15)':'rgba(255,255,255,0.08)'):'transparent',
        border:'none', color: danger && hov ?'#EF4444':'#6B7280', borderRadius:8, padding:'5px 7px', cursor:'pointer', transition:'all .15s' }}>
      {children}
    </button>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const btnStyle    = { background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'white', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer' };
const inputStyle  = { width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 13px', fontSize:13, color:'#fff', outline:'none' };
const saveBtn     = { background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'white', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer' };
const cancelBtn   = { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#9CA3AF', borderRadius:10, padding:'9px 18px', fontSize:13, cursor:'pointer' };
const modalCard   = { background:'#071630', border:'1px solid rgba(255,255,255,0.1)', borderRadius:20, padding:'28px', width:420, maxWidth:'95vw' };
const modalTitle  = { fontSize:18, fontWeight:900, fontFamily:"'Playfair Display',serif", marginBottom:22, color:'#fff' };
