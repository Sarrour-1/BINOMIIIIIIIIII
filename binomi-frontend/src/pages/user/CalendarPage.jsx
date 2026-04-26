import React, { useState, useEffect } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Spinner } from '../../components/common/UI';
import { calendarAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import { Navigate } from 'react-router-dom';

// houseId = space.id so all members share the same calendar

const COLORS  = ['#22D3EE','#1D9E75','#D4537E','#378ADD','#BA7517','#D85A30','#7F77DD','#EF4444'];
const MONTHS  = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const DAYS    = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];

export default function CalendarPage() {
  const { user } = useAuth();
  const { space } = useSpace();
  const houseId  = space?.id;

  if (!space) return <Navigate to="/space" replace />;

  const [events,  setEvents]  = useState([]);
  const [current, setCurrent] = useState(new Date());
  const [filterM, setFilterM] = useState('all');
  const [modal,   setModal]   = useState(null);
  const [form,    setForm]    = useState({ title:'', date:'', time:'', color: COLORS[0], memberId:'all' });
  const [loading, setLoading] = useState(true);

  // Membres du logement depuis le contexte space (pas besoin d'appel admin)
  const members = Object.entries(space?.memberNames || {}).map(([id, fullName]) => {
    const parts = fullName.trim().split(' ');
    return { id, firstName: parts[0] || '', lastName: parts.slice(1).join(' ') || '' };
  });

  useEffect(() => {
    loadEvents();
  }, [houseId]);

  const loadEvents = () => {
    setLoading(true);
    calendarAPI.getAll(houseId)
      .then(r => setEvents(r.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  };

  const openAdd = (date = '') => {
    setForm({ title:'', date: date || todayStr(), time:'', color: COLORS[0], memberId:'all' });
    setModal({ mode: 'add' });
  };

  const openEdit = (ev) => {
    setForm({ title: ev.title, date: ev.date, time: ev.time||'', color: ev.color||COLORS[0], memberId: ev.memberId||'all' });
    setModal({ mode: 'edit', event: ev });
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = { ...form, houseId };
    if (modal.mode === 'add') {
      const r = await calendarAPI.create(payload);
      setEvents(ev => [...ev, r.data]);
    } else {
      const r = await calendarAPI.update(modal.event.id, payload);
      setEvents(ev => ev.map(x => x.id === modal.event.id ? r.data : x));
    }
    setModal(null);
  };

  const remove = async () => {
    await calendarAPI.delete(modal.event.id);
    setEvents(ev => ev.filter(x => x.id !== modal.event.id));
    setModal(null);
  };

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ── Calendar grid ──────────────────────────────────────
  const year     = current.getFullYear();
  const month    = current.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInM  = new Date(year, month + 1, 0).getDate();
  const daysInP  = new Date(year, month, 0).getDate();
  const today    = new Date();

  const cells = [];
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: daysInP - i, other: true, mo: month - 1 });
  for (let d = 1; d <= daysInM; d++)       cells.push({ day: d, other: false, mo: month });
  while (cells.length % 7 !== 0)            cells.push({ day: cells.length - daysInM - firstDay + 1, other: true, mo: month + 1 });

  const dateStr = (cell) =>
    `${year}-${String(cell.mo + 1).padStart(2,'0')}-${String(cell.day).padStart(2,'0')}`;

  const cellEvents = (cell) => {
    const ds = dateStr(cell);
    return events.filter(e =>
      e.date === ds &&
      (filterM === 'all' || e.memberId === filterM || e.memberId === 'all')
    );
  };

  const allMembers = [{ id:'all', firstName:'Tous', lastName:'', color:'#6B7280' }, ...members];

  const upcomingToday = events.filter(e => e.date === todayStr()).length;

  return (
    <AppLayout>
      <Topbar
        title="Calendrier"
        subtitle={`${events.length} événement${events.length!==1?'s':''} · ${upcomingToday} aujourd'hui`}
        actions={
          <button onClick={() => openAdd()} style={btnStyle}>+ Ajouter</button>
        }
      />

      <div style={{ padding:'20px 30px', flex:1, display:'flex', flexDirection:'column' }}>

        {/* Month navigation */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
          <button style={navBtn} onClick={() => setCurrent(new Date(year, month-1, 1))}>‹</button>
          <span style={{ fontSize:16, fontWeight:800, minWidth:160, textAlign:'center', fontFamily:"'Playfair Display',serif" }}>
            {MONTHS[month]} {year}
          </span>
          <button style={navBtn} onClick={() => setCurrent(new Date(year, month+1, 1))}>›</button>
          <button style={{ ...navBtn, fontSize:11, padding:'5px 12px' }}
            onClick={() => setCurrent(new Date())}>Aujourd'hui</button>
        </div>

        {/* Member filter chips */}
        <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap' }}>
          {allMembers.map(m => {
            const active = filterM === m.id;
            return (
              <div key={m.id} onClick={() => setFilterM(m.id)}
                style={{ display:'flex', alignItems:'center', gap:5, border:`1px solid ${active ? m.color:'rgba(255,255,255,0.1)'}`,
                  borderRadius:20, padding:'4px 12px 4px 5px', cursor:'pointer',
                  background: active ? m.color+'22':'transparent',
                  color: active ? '#fff':'#9CA3AF', fontSize:12, fontWeight: active?700:400, transition:'all .15s' }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:m.color,
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:'white' }}>
                  {(m.firstName+m.lastName).slice(0,2).toUpperCase()}
                </div>
                {m.firstName} {m.lastName}
              </div>
            );
          })}
        </div>

        {/* Calendar grid */}
        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}><Spinner size={40}/></div>
        ) : (
          <div style={{ border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, overflow:'hidden', flex:1 }}>
            {/* Day headers */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', borderBottom:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)' }}>
              {DAYS.map(d => (
                <div key={d} style={{ textAlign:'center', padding:'10px 4px', fontSize:11, fontWeight:700, color:'#6B7280', textTransform:'uppercase', letterSpacing:'0.5px' }}>
                  {d}
                </div>
              ))}
            </div>
            {/* Day cells */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)' }}>
              {cells.map((cell, i) => {
                const ds = dateStr(cell);
                const isToday = !cell.other && cell.day===today.getDate() && month===today.getMonth() && year===today.getFullYear();
                const ev = cellEvents(cell);
                return (
                  <div key={i} onClick={() => !cell.other && openAdd(ds)}
                    style={{ minHeight:88, borderRight:'1px solid rgba(255,255,255,0.06)',
                      borderBottom:'1px solid rgba(255,255,255,0.06)', padding:6, cursor:'pointer',
                      opacity: cell.other ? 0.3 : 1, transition:'background .12s',
                      background:'transparent' }}
                    onMouseEnter={e => { if (!cell.other) e.currentTarget.style.background='rgba(255,255,255,0.03)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='transparent'; }}>

                    {/* Day number */}
                    <div style={{ width:24, height:24, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:12, fontWeight: isToday ? 800:400,
                      color: isToday ? '#111923':'#9CA3AF',
                      background: isToday ? '#22D3EE':'transparent', marginBottom:3 }}>
                      {cell.day}
                    </div>

                    {/* Events */}
                    {ev.slice(0, 3).map(e => {
                      const creatorName = e.createdByName || space?.memberNames?.[e.createdById] || null;
                      const initials = creatorName
                        ? creatorName.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
                        : null;
                      const firstName = creatorName ? creatorName.split(' ')[0] : null;
                      return (
                        <div key={e.id}
                          onClick={ev => { ev.stopPropagation(); openEdit(e); }}
                          style={{ borderRadius:5, padding:'2px 6px 2px 4px', fontSize:10, fontWeight:600, marginBottom:2,
                            background:(e.color||'#22D3EE')+'28', color:e.color||'#22D3EE',
                            display:'flex', alignItems:'center', gap:4, cursor:'pointer',
                            overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis',
                            border:`1px solid ${(e.color||'#22D3EE')}44` }}>
                          {initials && (
                            <div style={{ width:14, height:14, borderRadius:'50%', background:e.color||'#22D3EE',
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontSize:7, fontWeight:800, color:'#071630', flexShrink:0, flexShrink:0 }}>
                              {initials}
                            </div>
                          )}
                          <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {firstName && <span style={{ opacity:0.75 }}>{firstName} · </span>}{e.title}
                          </span>
                        </div>
                      );
                    })}
                    {ev.length > 3 && (
                      <div style={{ fontSize:10, color:'#6B7280', paddingLeft:4 }}>+{ev.length-3} autres</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div onClick={() => setModal(null)}
          style={{ position:'fixed', inset:0, background:'rgba(17,25,35,0.85)', backdropFilter:'blur(8px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background:'#071630', border:'1px solid rgba(255,255,255,0.1)', borderRadius:20, padding:'28px', width:420, maxWidth:'95vw' }}>

            <div style={{ fontSize:18, fontWeight:900, fontFamily:"'Playfair Display',serif", marginBottom: modal.mode==='edit' && modal.event?.createdByName ? 8 : 22, color:'#fff' }}>
              {modal.mode==='add' ? 'Nouvel événement' : 'Modifier l\'événement'}
            </div>
            {modal.mode==='edit' && modal.event?.createdByName && (
              <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:18,
                background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)',
                borderRadius:10, padding:'7px 12px' }}>
                <div style={{ width:22, height:22, borderRadius:'50%', background:'rgba(34,211,238,0.18)',
                  border:'1px solid rgba(34,211,238,0.35)', display:'flex', alignItems:'center',
                  justifyContent:'center', fontSize:9, fontWeight:800, color:'#22D3EE', flexShrink:0 }}>
                  {(modal.event.createdByName).split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)}
                </div>
                <span style={{ fontSize:11, color:'#9CA3AF' }}>
                  Ajouté par <strong style={{ color:'#EFF6FF' }}>{modal.event.createdByName}</strong>
                </span>
              </div>
            )}

            <form onSubmit={save}>
              <Field label="Titre">
                <input value={form.title} onChange={e=>setField('title',e.target.value)}
                  placeholder="Ex: Réunion, Courses, Sortie..." required style={inputStyle}/>
              </Field>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <Field label="Date">
                  <input type="date" value={form.date} onChange={e=>setField('date',e.target.value)} required style={inputStyle}/>
                </Field>
                <Field label="Heure (optionnel)">
                  <input type="time" value={form.time} onChange={e=>setField('time',e.target.value)} style={inputStyle}/>
                </Field>
              </div>

              <Field label="Assigné à">
                <select value={form.memberId} onChange={e=>setField('memberId',e.target.value)} style={inputStyle}>
                  <option value="all">Toute la maison</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </Field>

              <Field label="Couleur">
                <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:4 }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={()=>setField('color',c)}
                      style={{ width:26, height:26, borderRadius:'50%', background:c, cursor:'pointer',
                        border:`2px solid ${form.color===c ? '#fff':'transparent'}`,
                        boxShadow: form.color===c ? `0 0 0 3px ${c}55`:'none',
                        transition:'all .15s' }}/>
                  ))}
                </div>
              </Field>

              <div style={{ display:'flex', gap:8, marginTop:22, justifyContent:'flex-end' }}>
                {modal.mode==='edit' && (
                  <button type="button" onClick={remove}
                    style={{ ...cancelBtn, border:'1px solid rgba(239,68,68,0.4)', color:'#EF4444' }}>
                    Supprimer
                  </button>
                )}
                <button type="button" onClick={()=>setModal(null)} style={cancelBtn}>Annuler</button>
                <button type="submit" style={btnStyle}>Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const todayStr = () => new Date().toISOString().split('T')[0];

const btnStyle   = { background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', color:'white', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer' };
const navBtn     = { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'5px 14px', fontSize:16, color:'#9CA3AF', cursor:'pointer' };
const inputStyle = { width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 13px', fontSize:13, color:'#fff', outline:'none' };
const cancelBtn  = { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#9CA3AF', borderRadius:10, padding:'9px 18px', fontSize:13, cursor:'pointer' };
