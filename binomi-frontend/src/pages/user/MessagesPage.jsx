import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useSpace } from '../../context/ColocationSpaceContext';
import { messageAPI, userAPI } from '../../services/api';
import { Navigate } from 'react-router-dom';

/* ─── theme ─── */
const T = {
  navy:      '#071630',
  navyMid:   'rgba(7,22,48,0.60)',
  navyLight: 'rgba(7,22,48,0.35)',
  steel:     '#3B82F6',
  sky:       '#60A5FA',
  ice:       '#EFF6FF',
  glass:     'rgba(59,130,246,0.10)',
  glassMid:  'rgba(59,130,246,0.20)',
  border:    'rgba(59,130,246,0.20)',
  green:     '#10B981',
};

const PALETTE = ['#3B82F6','#60A5FA','#22D3EE','#7F77DD','#D4537E','#F59E0B','#10B981'];
function memberColor(uid = '') {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = uid.charCodeAt(i) + ((h << 5) - h);
  return PALETTE[Math.abs(h) % PALETTE.length];
}
function initials(name = '') {
  return name.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
}

/* Java LocalDateTime can serialize as [year,month,day,hour,min,sec,nano] array */
function parseDate(sentAt) {
  if (!sentAt) return null;
  if (Array.isArray(sentAt)) {
    const [y, mo, d, h = 0, mi = 0, s = 0] = sentAt;
    return new Date(y, mo - 1, d, h, mi, s);
  }
  return new Date(sentAt);
}
function formatTime(sentAt) {
  const d = parseDate(sentAt);
  if (!d || isNaN(d)) return '';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
function formatDay(sentAt) {
  const d = parseDate(sentAt);
  if (!d || isNaN(d)) return null;
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Aujourd'hui";
  const yest = new Date(today); yest.setDate(today.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace('/api', '');

function resolveAvatar(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${BASE_URL}/uploads/${url}`;
}

/* ─── Avatar ─── */
function Avatar({ name, uid, avatarUrl, size = 32 }) {
  const color = memberColor(uid);
  const src   = resolveAvatar(avatarUrl);
  return src ? (
    <img
      src={src}
      alt={name}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: `2px solid ${color}55` }}
      onError={e => { e.currentTarget.style.display = 'none'; }}
    />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: `${color}28`, border: `2px solid ${color}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.36, fontWeight: 800, color, userSelect: 'none',
    }}>
      {initials(name)}
    </div>
  );
}

/* ─── Typing animation ─── */
function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 5, height: 5, borderRadius: '50%', background: T.sky,
          animation: `tdot 1.3s ${i * 0.22}s infinite ease-in-out`,
          display: 'inline-block',
        }} />
      ))}
      <style>{`@keyframes tdot{0%,80%,100%{opacity:.15;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}`}</style>
    </span>
  );
}

/* ─── Message bubble ─── */
function Bubble({ msg, mine, avatarUrl }) {
  const color = memberColor(msg.senderId);

  return (
    <div style={{
      display: 'flex',
      flexDirection: mine ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 10,
      width: '100%',
      marginBottom: 14,
    }}>
      {/* Avatar toujours visible pour les autres */}
      {!mine && (
        <Avatar name={msg.senderName || '?'} uid={msg.senderId} avatarUrl={avatarUrl} size={36} />
      )}

      <div style={{ maxWidth: 420, minWidth: 0 }}>
        {/* Nom expéditeur — affiché sur TOUS les messages */}
        <div style={{
          fontSize: 11, fontWeight: 700, marginBottom: 5,
          color: mine ? 'rgba(96,165,250,0.7)' : color,
          textAlign: mine ? 'right' : 'left',
        }}>
          {mine ? 'Vous' : (msg.senderName || 'Inconnu')}
        </div>

        {/* Bulle */}
        <div style={{
          padding: '10px 16px',
          borderRadius: mine ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
          background: mine
            ? 'linear-gradient(135deg,#1D4ED8,#3B82F6)'
            : 'rgba(255,255,255,0.07)',
          border: mine ? 'none' : '1px solid rgba(59,130,246,0.28)',
          color: mine ? '#fff' : T.ice,
          fontSize: 14,
          lineHeight: 1.55,
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap',
        }}>
          {msg.content}
        </div>

        {/* Heure */}
        <div style={{
          fontSize: 10,
          color: 'rgba(148,163,184,0.5)',
          marginTop: 4,
          textAlign: mine ? 'right' : 'left',
        }}>
          {formatTime(msg.sentAt)}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MESSAGES PAGE
══════════════════════════════════════════════════ */
export default function MessagesPage() {
  const { user } = useAuth();
  const { space } = useSpace();

  const [activeChat, setActiveChat]     = useState('group');
  const [groupMsgs, setGroupMsgs]       = useState([]);
  const [privateMsgs, setPrivateMsgs]   = useState({});
  const [typing, setTyping]             = useState({});
  const [text, setText]                 = useState('');
  const [sending, setSending]           = useState(false);
  const [memberAvatars, setMemberAvatars] = useState({}); // { userId: avatarUrl }

  const bottomRef    = useRef(null);
  const typingTimers = useRef({});
  const lastTyped    = useRef(0);

  if (!space) return <Navigate to="/space" replace />;

  const spaceId     = space.id;
  const memberNames = space.memberNames || {};
  const members     = Object.entries(memberNames).filter(([uid]) => uid !== user?.id);

  /* fetch member avatars once */
  useEffect(() => {
    const ids = space.memberIds || [];
    if (ids.length === 0) return;
    userAPI.getMembers(ids).then(r => {
      const map = {};
      (r.data || []).forEach(m => { map[m.id] = m.avatarUrl; });
      // also include current user's avatar
      if (user?.id && user?.avatarUrl) map[user.id] = user.avatarUrl;
      setMemberAvatars(map);
    }).catch(() => {});
  }, [spaceId]);

  /* initial load */
  useEffect(() => {
    messageAPI.getGroup(spaceId).then(r => setGroupMsgs(r.data || [])).catch(() => {});
  }, [spaceId]);

  useEffect(() => {
    if (activeChat !== 'group' && !privateMsgs[activeChat]) {
      messageAPI.getPrivate(spaceId, activeChat)
        .then(r => setPrivateMsgs(p => ({ ...p, [activeChat]: r.data || [] })))
        .catch(() => {});
    }
  }, [activeChat, spaceId]);

  /* SSE */
  useEffect(() => {
    const token = localStorage.getItem('binomi_token');
    const es = new EventSource(`${BASE_URL}/api/messages/space/${spaceId}/stream?token=${token}`);

    es.addEventListener('message', e => {
      const msg = JSON.parse(e.data);
      setGroupMsgs(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
    });

    es.addEventListener('private', e => {
      const msg = JSON.parse(e.data);
      if (msg.senderId !== user?.id && msg.recipientId !== user?.id) return;
      const otherId = msg.senderId === user?.id ? msg.recipientId : msg.senderId;
      setPrivateMsgs(prev => {
        const cur = prev[otherId] || [];
        if (cur.some(m => m.id === msg.id)) return prev;
        return { ...prev, [otherId]: [...cur, msg] };
      });
    });

    es.addEventListener('typing', e => {
      const data = JSON.parse(e.data);
      if (data.senderId === user?.id) return;
      setTyping(prev => ({ ...prev, [data.senderId]: data.senderName }));
      clearTimeout(typingTimers.current[data.senderId]);
      typingTimers.current[data.senderId] = setTimeout(() => {
        setTyping(prev => { const n = { ...prev }; delete n[data.senderId]; return n; });
      }, 3000);
    });

    return () => es.close();
  }, [spaceId, user?.id]);

  /* auto-scroll */
  const currentMsgs = activeChat === 'group' ? groupMsgs : (privateMsgs[activeChat] || []);
  useEffect(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [currentMsgs.length, typing]);

  /* typing notify */
  const handleChange = e => {
    setText(e.target.value);
    if (e.target.value.trim()) {
      const now = Date.now();
      if (now - lastTyped.current > 2000) {
        lastTyped.current = now;
        messageAPI.typing(spaceId).catch(() => {});
      }
    }
  };

  /* send */
  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    const content = text.trim();
    setText('');
    try {
      if (activeChat === 'group') await messageAPI.send(spaceId, content);
      else await messageAPI.sendPrivate(spaceId, activeChat, content);
    } catch { setText(content); }
    finally { setSending(false); }
  };

  /* build display list with day separators */
  const buildItems = (msgs) => {
    const out = [];
    let lastDay = null;
    msgs.forEach((msg, i) => {
      const day = formatDay(msg.sentAt);
      if (day && day !== lastDay) {
        out.push({ type: 'day', label: day, key: `day-${i}` });
        lastDay = day;
      }
      out.push({ type: 'msg', msg, idx: i });
    });
    return out;
  };

  const items = buildItems(currentMsgs);
  const typingNames = Object.values(typing);
  const activeName = activeChat === 'group'
    ? (space.postTitre || 'Général')
    : (memberNames[activeChat] || 'Conversation privée');

  return (
    <AppLayout>
      <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>

        {/* ════ SIDEBAR ════ */}
        <div style={{
          width: 240, flexShrink: 0,
          borderRight: `1px solid ${T.border}`,
          background: 'rgba(7,22,48,0.50)',
          display: 'flex', flexDirection: 'column',
        }}>
          {/* space name */}
          <div style={{ padding: '16px 14px 12px', borderBottom: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: T.steel, textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 4 }}>
              Espace privé
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: T.ice, fontFamily: "'Playfair Display',serif", lineHeight: 1.3 }}>
              {space.postTitre || 'Ma Colocation'}
            </div>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '8px' }}>
            {/* Group channel */}
            <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(96,165,250,0.45)', textTransform: 'uppercase', letterSpacing: '.1em', padding: '8px 8px 4px' }}>
              Canaux
            </div>
            <SideBtn
              active={activeChat === 'group'}
              onClick={() => setActiveChat('group')}
              left={<div style={{ width: 30, height: 30, borderRadius: 9, background: activeChat === 'group' ? 'rgba(59,130,246,0.30)' : T.glass, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>#</div>}
              label="Général"
              sub={`${Object.keys(memberNames).length} membres`}
            />

            {members.length > 0 && (
              <>
                <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(96,165,250,0.45)', textTransform: 'uppercase', letterSpacing: '.1em', padding: '12px 8px 4px' }}>
                  Messages privés
                </div>
                {members.map(([uid, name]) => (
                  <SideBtn
                    key={uid}
                    active={activeChat === uid}
                    onClick={() => setActiveChat(uid)}
                    left={
                      <div style={{ position: 'relative', flexShrink: 0 }}>
                        <Avatar name={name} uid={uid} avatarUrl={memberAvatars[uid]} size={30} />
                        <div style={{ position: 'absolute', bottom: 0, right: 0, width: 8, height: 8, borderRadius: '50%', background: T.green, border: '1.5px solid #071630' }} />
                      </div>
                    }
                    label={name}
                    sub="En ligne"
                  />
                ))}
              </>
            )}
          </div>
        </div>

        {/* ════ CHAT AREA ════ */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* header */}
          <div style={{ padding: '12px 20px', borderBottom: `1px solid ${T.border}`, background: T.navyMid, backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {activeChat === 'group'
              ? <div style={{ width: 38, height: 38, borderRadius: 11, background: T.glass, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>💬</div>
              : <div style={{ position: 'relative', flexShrink: 0 }}>
                  <Avatar name={activeName} uid={activeChat} avatarUrl={memberAvatars[activeChat]} size={38} />
                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: T.green, border: '2px solid #071630' }} />
                </div>
            }
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: T.ice }}>
                {activeChat === 'group' ? '# Général' : activeName}
              </div>
              <div style={{ fontSize: 11, color: T.steel }}>
                {activeChat === 'group'
                  ? `${Object.keys(memberNames).length} membre${Object.keys(memberNames).length > 1 ? 's' : ''}`
                  : 'Message privé · En ligne'}
              </div>
            </div>
          </div>

          {/* messages */}
          <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 8px', display: 'flex', flexDirection: 'column', gap: 0 }}>
            {currentMsgs.length === 0 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: T.steel, fontSize: 13, gap: 8 }}>
                <div style={{ fontSize: 36 }}>{activeChat === 'group' ? '💬' : '🔒'}</div>
                <div style={{ fontWeight: 700, color: T.ice }}>
                  {activeChat === 'group' ? 'Bienvenue dans le groupe !' : `Discutez en privé avec ${activeName}`}
                </div>
                <div style={{ fontSize: 12 }}>
                  {activeChat === 'group' ? 'Envoyez le premier message.' : 'Cette conversation est privée.'}
                </div>
              </div>
            )}

            {items.map((item) => {
              if (item.type === 'day') {
                return (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0 10px' }}>
                    <div style={{ flex: 1, height: 1, background: 'rgba(59,130,246,0.15)' }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(96,165,250,0.55)', whiteSpace: 'nowrap', padding: '2px 10px', background: T.glass, borderRadius: 20, border: `1px solid ${T.border}` }}>
                      {item.label}
                    </span>
                    <div style={{ flex: 1, height: 1, background: 'rgba(59,130,246,0.15)' }} />
                  </div>
                );
              }

              const { msg, idx } = item;
              const mine = msg.senderId === user?.id;

              return (
                <Bubble
                  key={msg.id || idx}
                  msg={msg}
                  mine={mine}
                  avatarUrl={memberAvatars[msg.senderId]}
                />
              );
            })}

            {/* typing indicator */}
            {typingNames.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 32, flexShrink: 0 }} />
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${T.border}`, borderRadius: '18px 18px 18px 4px' }}>
                  <TypingDots />
                  <span style={{ fontSize: 11, color: T.sky, fontStyle: 'italic' }}>
                    {typingNames.join(' & ')} {typingNames.length > 1 ? 'écrivent' : 'écrit'}…
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* input */}
          <div style={{ padding: '12px 20px 14px', borderTop: `1px solid ${T.border}`, background: 'rgba(7,22,48,0.45)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, background: 'rgba(255,255,255,0.05)', border: `1.5px solid ${T.border}`, borderRadius: 18, padding: '8px 8px 8px 16px', transition: 'border-color .15s' }}
              onFocusCapture={e => e.currentTarget.style.borderColor = T.sky}
              onBlurCapture={e  => e.currentTarget.style.borderColor = T.border}
            >
              <textarea
                rows={1}
                value={text}
                onChange={handleChange}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
                }}
                placeholder={activeChat === 'group' ? 'Écrire dans # Général…' : `Message à ${activeName}…`}
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  resize: 'none', fontSize: 13, color: T.ice, lineHeight: 1.5,
                  maxHeight: 120, overflowY: 'auto', padding: '4px 0',
                  fontFamily: 'inherit',
                }}
              />
              <button
                onClick={send}
                disabled={!text.trim() || sending}
                style={{
                  width: 36, height: 36, borderRadius: 11, border: 'none', flexShrink: 0,
                  background: text.trim() && !sending
                    ? 'linear-gradient(135deg,#2563EB,#3B82F6)'
                    : 'rgba(59,130,246,0.12)',
                  cursor: text.trim() && !sending ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .15s',
                }}
              >
                <svg width="14" height="14" fill="none" stroke={text.trim() && !sending ? '#fff' : T.steel} strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

/* ─── Sidebar button ─── */
function SideBtn({ active, onClick, left, label, sub }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
      padding: '7px 8px', borderRadius: 10, border: 'none', cursor: 'pointer',
      background: active ? 'rgba(59,130,246,0.22)' : 'transparent',
      marginBottom: 2, transition: 'background .15s', textAlign: 'left',
    }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(59,130,246,0.10)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      {left}
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: active ? '#EFF6FF' : '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {label}
        </div>
        <div style={{ fontSize: 10, color: active ? '#60A5FA' : 'rgba(148,163,184,0.55)' }}>{sub}</div>
      </div>
    </button>
  );
}
