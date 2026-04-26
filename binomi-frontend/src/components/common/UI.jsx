import React, { useState, useEffect, useRef } from 'react';

/* ── Midnight Vivid Premium v2 palette ─────── */
const T = {
  navy:      '#030912',
  navyMid:   '#071630',
  steel:     '#3B82F6',
  steelDark: '#2563EB',
  sky:       '#60A5FA',
  ice:       '#EFF6FF',
  cyan:      '#22D3EE',
  violet:    '#818CF8',
  rose:      '#F472B6',

  surface:      'rgba(59,130,246,0.08)',
  surfaceHover: 'rgba(59,130,246,0.16)',
  glass:        'rgba(59,130,246,0.07)',

  textPrimary:   '#EFF6FF',
  textSecondary: '#93C5FD',
  textMuted:     '#60A5FA',
  textDim:       'rgba(147,197,253,0.50)',

  border:      'rgba(96,165,250,0.16)',
  borderHover: 'rgba(96,165,250,0.36)',

  amber: '#F59E0B', green: '#10B981', red: '#EF4444', purple: '#818CF8',

  /* legacy aliases */
  ink:    '#EFF6FF', inkMid: '#93C5FD', gray: '#60A5FA',
  ocean:  '#3B82F6', oceanDark: '#2563EB',
  royalGlow: 'rgba(59,130,246,0.22)',

  _steel: '#5483B3',
  _sky:   '#7DA0CA',
  _ice:   '#C1E8FF',
};

export { T };

/* ── Logo ─────────────────────────────────── */
export function Logo({ size = 32 }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{
        width:size, height:size, borderRadius:size*0.28,
        background:'linear-gradient(135deg,#2563EB,#22D3EE)',
        display:'flex', alignItems:'center', justifyContent:'center',
        boxShadow:'0 4px 18px rgba(59,130,246,0.55), 0 0 0 1px rgba(34,211,238,0.25)',
      }}>
        <svg width={size*0.50} height={size*0.50} fill="none" stroke="#fff" strokeWidth="2.2" viewBox="0 0 24 24">
          <path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/>
        </svg>
      </div>
      <span style={{
        fontSize:size*0.55, fontWeight:900, color:'#EFF6FF',
        fontFamily:"'Playfair Display',serif", letterSpacing:'-0.3px'
      }}>
        Binom<span style={{ background:'linear-gradient(135deg,#60A5FA,#22D3EE)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>i</span>
      </span>
    </div>
  );
}

/* ── Spinner ──────────────────────────────── */
export function Spinner({ size = 36, color }) {
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%',
      border:`3px solid rgba(59,130,246,0.15)`,
      borderTopColor: color || '#60A5FA',
      borderRightColor: color ? `${color}44` : 'rgba(34,211,238,0.40)',
      animation:'spin .75s linear infinite',
      flexShrink:0,
    }}/>
  );
}

/* ── Skeleton ─────────────────────────────── */
export function Skeleton({ width, height, circle, style = {} }) {
  return (
    <div className="skeleton" style={{
      width: width || '100%',
      height: height || 14,
      borderRadius: circle ? '50%' : undefined,
      flexShrink: 0,
      ...style,
    }}/>
  );
}

export function SkeletonCard({ rows = 3 }) {
  return (
    <div className="card" style={{ padding:'20px' }}>
      <Skeleton height={22} width="65%" style={{ marginBottom:14 }}/>
      {Array.from({ length:rows }).map((_,i) => (
        <Skeleton key={i} height={13} width={i === rows-1 ? '55%' : '100%'} style={{ marginBottom:8 }}/>
      ))}
    </div>
  );
}

/* ── Badge ────────────────────────────────── */
export function Badge({ label, color }) {
  const c = color || '#3B82F6';
  return (
    <span style={{
      display:'inline-flex', alignItems:'center',
      padding:'3px 10px', borderRadius:20,
      fontSize:10, fontWeight:700,
      background:`${c}22`, color:c,
      border:`1px solid ${c}38`,
      letterSpacing:'.04em',
    }}>
      {label}
    </span>
  );
}

/* ── Button ───────────────────────────────── */
export function Btn({ children, onClick, variant, size, full, disabled, loading, icon }) {
  const [hov, setHov] = useState(false);
  const isGhost  = variant === 'ghost';
  const isDanger = variant === 'danger';
  const isLg = size === 'lg', isSm = size === 'sm';
  const pad = isLg ? '13px 28px' : isSm ? '7px 14px' : '10px 20px';
  const fs  = isLg ? 14 : isSm ? 12 : 13;
  const isDisabled = disabled || loading;

  const baseStyle = {
    padding:pad, fontSize:fs, fontWeight:700,
    borderRadius:11,
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    width: full ? '100%' : 'auto',
    transition: 'all .20s',
    display:'inline-flex', alignItems:'center', justifyContent:'center', gap:7,
    position:'relative', overflow:'hidden',
    letterSpacing:'.01em',
    flexShrink:0,
  };

  if (isDanger) return (
    <button
      onClick={isDisabled ? undefined : onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={isDisabled}
      style={{
        ...baseStyle,
        background: isDisabled
          ? 'rgba(239,68,68,0.15)'
          : hov ? 'linear-gradient(135deg,#B91C1C,#DC2626)' : 'linear-gradient(135deg,#DC2626,#EF4444)',
        color: isDisabled ? 'rgba(252,165,165,0.40)' : '#fff',
        border: 'none',
        boxShadow: (!isDisabled && hov) ? '0 8px 28px rgba(239,68,68,0.50)' : '0 4px 18px rgba(239,68,68,0.30)',
        transform: (hov && !isDisabled) ? 'translateY(-1px)' : 'none',
      }}
    >
      {loading ? <Spinner size={14} color="#fff"/> : icon}
      {children}
    </button>
  );

  if (isGhost) return (
    <button
      onClick={isDisabled ? undefined : onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={isDisabled}
      style={{
        ...baseStyle,
        background: isDisabled ? 'transparent' : hov ? 'rgba(59,130,246,0.18)' : 'rgba(59,130,246,0.08)',
        color: isDisabled ? 'rgba(96,165,250,0.28)' : hov ? '#EFF6FF' : '#60A5FA',
        border: `1.5px solid ${isDisabled ? 'rgba(96,165,250,0.10)' : hov ? 'rgba(96,165,250,0.45)' : 'rgba(96,165,250,0.22)'}`,
        boxShadow: hov && !isDisabled ? '0 4px 14px rgba(59,130,246,0.20)' : 'none',
        transform: hov && !isDisabled ? 'translateY(-1px)' : 'none',
      }}
    >
      {loading ? <Spinner size={14} color="#60A5FA"/> : icon}
      {children}
    </button>
  );

  return (
    <button
      onClick={isDisabled ? undefined : onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={isDisabled}
      style={{
        ...baseStyle,
        background: isDisabled
          ? 'rgba(59,130,246,0.10)'
          : hov
            ? 'linear-gradient(135deg,#3B82F6,#22D3EE)'
            : 'linear-gradient(135deg,#2563EB,#3B82F6)',
        color: isDisabled ? 'rgba(96,165,250,0.35)' : '#EFF6FF',
        border: 'none',
        boxShadow: (!isDisabled)
          ? hov
            ? '0 10px 32px rgba(59,130,246,0.60), 0 0 0 1px rgba(34,211,238,0.20)'
            : '0 4px 20px rgba(59,130,246,0.40)'
          : 'none',
        transform: (hov && !isDisabled) ? 'translateY(-1.5px)' : 'none',
      }}
    >
      {/* shine overlay */}
      {!isDisabled && (
        <span style={{
          position:'absolute', inset:0,
          background:'linear-gradient(135deg,rgba(255,255,255,0.14) 0%,transparent 55%)',
          borderRadius:'inherit', pointerEvents:'none',
        }}/>
      )}
      {loading ? <Spinner size={14} color="#EFF6FF"/> : icon}
      {children}
    </button>
  );
}

/* ── Card (wrapper) ──────────────────────── */
export function Card({ children, style = {}, onClick, hover, flat }) {
  return (
    <div
      className={flat ? 'card-flat' : `card${hover ? ' hover-lift' : ''}`}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
}

/* ── Progress bar ─────────────────────────── */
export function ProgressBar({ value = 0, max = 100, color, height = 6, showLabel }) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const c = color || '#3B82F6';
  return (
    <div>
      {showLabel && (
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
          <span style={{ fontSize:10, color:'rgba(147,197,253,0.50)', fontWeight:600 }}>{showLabel}</span>
          <span style={{ fontSize:10, fontWeight:800, color:c }}>{pct}%</span>
        </div>
      )}
      <div style={{
        height, borderRadius:999,
        background:'rgba(59,130,246,0.10)',
        overflow:'hidden', position:'relative',
      }}>
        <div style={{
          height:'100%', width:`${pct}%`,
          background: `linear-gradient(90deg, ${c}cc, ${c})`,
          borderRadius:999,
          transition:'width .5s cubic-bezier(.22,1,.36,1)',
          position:'relative',
          boxShadow:`0 0 8px ${c}55`,
        }}>
          {pct > 10 && (
            <span style={{
              position:'absolute', right:0, top:'50%', transform:'translateY(-50%)',
              width: height+2, height: height+2, borderRadius:'50%',
              background:c, boxShadow:`0 0 6px ${c}80`,
            }}/>
          )}
        </div>
      </div>
    </div>
  );
}

const BASE_URL_IMG = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const resolveImgUrl = (url) => {
  if (!url) return null;
  if (url.includes('placeholder')) return null;
  if (url.startsWith('http') || url.startsWith('blob')) return url;
  return `${BASE_URL_IMG}/uploads/${url}`;
};

/* ── ColocCard (listing) ─────────────────── */
export function ColocCard({ post, onClick }) {
  const [hov, setHov] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const imgSrc = resolveImgUrl(post.imageUrl || post.imageURL);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - 0.5) * 8;
    const y = ((e.clientY - r.top)  / r.height - 0.5) * -8;
    setTilt({ x, y });
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => { setHov(false); setTilt({ x:0, y:0 }); }}
      onMouseMove={onMove}
      style={{
        cursor: 'pointer',
        background: hov ? 'rgba(59,130,246,0.13)' : 'rgba(59,130,246,0.06)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        border: `1px solid ${hov ? 'rgba(96,165,250,0.38)' : 'rgba(96,165,250,0.16)'}`,
        borderRadius: 20,
        boxShadow: hov
          ? '0 24px 55px rgba(2,8,20,0.70), 0 0 0 1px rgba(59,130,246,0.26), inset 0 1px 0 rgba(239,246,255,0.10)'
          : '0 4px 22px rgba(2,8,20,0.40), inset 0 1px 0 rgba(96,165,250,0.07)',
        transform: hov
          ? `translateY(-6px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`
          : 'translateY(0) rotateX(0) rotateY(0)',
        transition: 'transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s ease, border-color .22s ease, background .22s ease',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Shine sweep */}
      <div style={{
        position:'absolute', top:0, left: hov ? '150%' : '-100%',
        width:'45%', height:'100%',
        background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)',
        transform:'skewX(-20deg)',
        transition: hov ? 'left .55s ease' : 'none',
        pointerEvents:'none', zIndex:2,
      }}/>

      {/* Image */}
      <div style={{ height:190, position:'relative', overflow:'hidden', borderRadius:'18px 18px 0 0', background:'rgba(7,22,48,0.80)' }}>
        {imgSrc
          ? <img src={imgSrc} alt={post.titre}
              style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform .50s ease', transform: hov ? 'scale(1.07)' : 'scale(1)' }}/>
          : (
            <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:8, opacity:.30 }}>
              <svg width="48" height="48" fill="none" stroke="#93C5FD" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/>
              </svg>
            </div>
          )
        }
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(3,9,18,0.82) 0%, transparent 55%)', pointerEvents:'none' }}/>

        {/* Availability badge */}
        <div style={{
          position:'absolute', top:10, right:10,
          background: post.disponible ? 'rgba(16,185,129,0.92)' : 'rgba(239,68,68,0.92)',
          backdropFilter:'blur(8px)', color:'#fff', borderRadius:20, padding:'4px 12px',
          fontSize:10, fontWeight:800, letterSpacing:'0.3px',
          boxShadow:`0 2px 12px ${post.disponible ? 'rgba(16,185,129,0.45)' : 'rgba(239,68,68,0.45)'}`,
          display:'flex', alignItems:'center', gap:5,
        }}>
          <span style={{ width:5, height:5, borderRadius:'50%', background:'rgba(255,255,255,0.8)', display:'inline-block', animation:'pulse 1.8s infinite' }}/>
          {post.disponible ? 'Disponible' : 'Indisponible'}
        </div>

        {/* Price */}
        {post.loyer > 0 && (
          <div style={{ position:'absolute', bottom:10, left:12 }}>
            <span style={{ fontSize:20, fontWeight:900, color:'#EFF6FF', textShadow:'0 2px 12px rgba(3,9,18,0.90)', letterSpacing:'-0.5px', fontFamily:"'Playfair Display',serif" }}>
              {post.loyer}
            </span>
            <span style={{ fontSize:10, fontWeight:600, color:'#93C5FD', marginLeft:4 }}>DT/mois</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding:'14px 16px 18px', position:'relative', zIndex:1 }}>
        <div style={{ fontSize:14, fontWeight:800, color:'#EFF6FF', marginBottom:6, lineHeight:1.3 }}>{post.titre}</div>
        <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:9 }}>
          <svg width="11" height="11" fill="none" stroke="#93C5FD" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          <span style={{ fontSize:12, color:'#93C5FD', fontWeight:500 }}>{post.ville}</span>
        </div>
        {post.description && (
          <p style={{ fontSize:11, color:'rgba(147,197,253,0.50)', lineHeight:1.65, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', marginBottom:11 }}>
            {post.description}
          </p>
        )}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {post.capacite > 0 && (
            <span style={{ fontSize:10, color:'#60A5FA', background:'rgba(59,130,246,0.10)', border:'1px solid rgba(96,165,250,0.20)', borderRadius:6, padding:'3px 9px', fontWeight:700, display:'flex', alignItems:'center', gap:4 }}>
              <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
              {post.capacite} pers.
            </span>
          )}
          {post.superficie > 0 && (
            <span style={{ fontSize:10, color:'#60A5FA', background:'rgba(59,130,246,0.10)', border:'1px solid rgba(96,165,250,0.20)', borderRadius:6, padding:'3px 9px', fontWeight:700 }}>
              {post.superficie} m²
            </span>
          )}
          {post.type && (
            <span style={{ fontSize:10, color:'#818CF8', background:'rgba(129,140,248,0.10)', border:'1px solid rgba(129,140,248,0.22)', borderRadius:6, padding:'3px 9px', fontWeight:700 }}>
              {post.type}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── StatCard ─────────────────────────────── */
export function StatCard({ label, value, sub, color, icon, trend }) {
  const c = color || '#3B82F6';
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold:.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="card hover-lift" style={{ padding:'18px 20px', cursor:'default', overflow:'hidden' }}>
      {/* Background glow */}
      <div style={{ position:'absolute', top:-30, right:-20, width:100, height:100, borderRadius:'50%', background:`radial-gradient(circle, ${c}18 0%, transparent 70%)`, pointerEvents:'none' }}/>

      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14, position:'relative' }}>
        <div style={{
          width:40, height:40, borderRadius:12,
          background:`linear-gradient(135deg,${c}20,${c}0a)`,
          border:`1.5px solid ${c}2E`,
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:`0 4px 12px ${c}15`,
        }}>
          {icon}
        </div>
        {trend !== undefined && (
          <span style={{
            fontSize:10, fontWeight:800,
            color: trend >= 0 ? '#10B981' : '#EF4444',
            background: trend >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${trend >= 0 ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
            borderRadius:6, padding:'2px 7px',
          }}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div style={{
        fontSize:30, fontWeight:900, color:c,
        letterSpacing:'-1.5px', lineHeight:1,
        fontFamily:"'Playfair Display',serif",
        animation: visible ? 'countUp .4s ease both' : 'none',
      }}>
        {value}
      </div>
      <div style={{ fontSize:12, fontWeight:600, marginTop:5, color:'#93C5FD' }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:'rgba(147,197,253,0.45)', marginTop:2 }}>{sub}</div>}
    </div>
  );
}

/* ── EmptyState ───────────────────────────── */
export function EmptyState({ icon, iconSvg, title, subtitle, action }) {
  return (
    <div style={{ textAlign:'center', padding:'72px 20px', animation:'fadeUp .45s ease' }}>
      <div style={{
        width:80, height:80, borderRadius:'50%',
        background:'rgba(59,130,246,0.07)',
        border:'2px dashed rgba(96,165,250,0.20)',
        display:'flex', alignItems:'center', justifyContent:'center',
        margin:'0 auto 20px',
        fontSize:icon ? 36 : undefined,
      }}>
        {iconSvg || icon || '🔍'}
      </div>
      <div style={{ fontSize:18, fontWeight:800, color:'#EFF6FF', fontFamily:"'Playfair Display',serif", marginBottom:8 }}>{title}</div>
      {subtitle && <div style={{ fontSize:13, color:'rgba(147,197,253,0.55)', maxWidth:340, margin:'0 auto 24px', lineHeight:1.7 }}>{subtitle}</div>}
      {action}
    </div>
  );
}

/* ── SectionHeader ────────────────────────── */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18, paddingBottom:14, borderBottom:'1px solid rgba(96,165,250,0.07)' }}>
      <div>
        <div style={{ fontSize:15, fontWeight:800, color:'#EFF6FF', fontFamily:"'Playfair Display',serif" }}>{title}</div>
        {subtitle && <div style={{ fontSize:12, color:'rgba(147,197,253,0.50)', marginTop:3 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

/* ── Toast ────────────────────────────────── */
export function Toast({ show, message, type = 'success', duration = 4000 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), duration + 400);
      return () => clearTimeout(t);
    }
  }, [show, duration]);

  if (!show && !visible) return null;

  const config = {
    success: { bg: 'linear-gradient(135deg,rgba(16,185,129,0.95),rgba(5,150,105,0.95))', border:'rgba(16,185,129,0.40)', bar:'rgba(167,243,208,0.55)',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> },
    error:   { bg: 'linear-gradient(135deg,rgba(239,68,68,0.95),rgba(185,28,28,0.95))',   border:'rgba(239,68,68,0.40)',  bar:'rgba(254,202,202,0.55)',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> },
    info:    { bg: 'linear-gradient(135deg,rgba(59,130,246,0.95),rgba(37,99,235,0.95))',   border:'rgba(59,130,246,0.40)', bar:'rgba(191,219,254,0.55)',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> },
    warning: { bg: 'linear-gradient(135deg,rgba(245,158,11,0.95),rgba(217,119,6,0.95))',  border:'rgba(245,158,11,0.40)', bar:'rgba(253,230,138,0.55)',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  };
  const cfg = config[type] || config.success;

  return (
    <div style={{
      position:'fixed', bottom:28, right:28, zIndex:9999,
      background:cfg.bg,
      backdropFilter:'blur(20px)',
      color:'#fff', borderRadius:14, padding:'13px 18px',
      fontSize:13, fontWeight:700,
      boxShadow:`0 12px 40px rgba(3,9,18,0.55), 0 0 0 1px ${cfg.border}`,
      animation:'toastSlide .32s cubic-bezier(.22,1,.36,1) both',
      display:'flex', alignItems:'center', gap:10,
      border:`1px solid ${cfg.border}`,
      minWidth:260, maxWidth:360,
      overflow:'hidden',
      opacity: visible ? 1 : 0,
      transition: visible ? 'none' : 'opacity .3s ease',
    }}>
      <div style={{
        width:28, height:28, borderRadius:8,
        background:'rgba(255,255,255,0.18)',
        display:'flex', alignItems:'center', justifyContent:'center',
        flexShrink:0,
      }}>
        {cfg.icon}
      </div>
      <span style={{ flex:1 }}>{message}</span>
      {/* progress bar */}
      <div style={{
        position:'absolute', bottom:0, left:0, right:0, height:3,
        background:'rgba(0,0,0,0.15)', borderRadius:'0 0 14px 14px', overflow:'hidden',
      }}>
        <div style={{
          height:'100%', background:cfg.bar,
          borderRadius:'inherit',
          animation:`progressBar ${duration}ms linear forwards`,
        }}/>
      </div>
    </div>
  );
}

/* ── FormInput ────────────────────────────── */
export function FormInput({ label, required, error, children, hint }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && (
        <div style={{
          fontSize:11, fontWeight:700,
          color: error ? '#f87171' : 'rgba(96,165,250,0.65)',
          textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:7,
          display:'flex', alignItems:'center', gap:5,
        }}>
          {label}
          {required && <span style={{ color:'rgba(96,165,250,0.40)' }}>*</span>}
        </div>
      )}
      {children}
      {hint && !error && <div style={{ fontSize:11, color:'rgba(147,197,253,0.40)', marginTop:5 }}>{hint}</div>}
      {error && (
        <div style={{ fontSize:11, color:'#f87171', marginTop:5, display:'flex', alignItems:'center', gap:4 }}>
          <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {error}
        </div>
      )}
    </div>
  );
}

export const inputStyle = (error) => ({
  width: '100%',
  background: 'rgba(59,130,246,0.07)',
  border: `1.5px solid ${error ? '#f87171' : 'rgba(96,165,250,0.20)'}`,
  borderRadius: 11, padding: '11px 13px',
  fontSize: 13, color: '#EFF6FF', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  transition: 'border-color .18s, box-shadow .18s, background .18s',
});

/* ── Divider ──────────────────────────────── */
export function Divider({ label }) {
  if (!label) return <div className="divider"/>;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, margin:'20px 0' }}>
      <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.12)' }}/>
      <span style={{ fontSize:11, color:'rgba(96,165,250,0.40)', fontWeight:600 }}>{label}</span>
      <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.12)' }}/>
    </div>
  );
}

/* ── Avatar ───────────────────────────────── */
export function Avatar({ src, name, size = 36, ring, color }) {
  const BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
  const resolved = src
    ? (src.startsWith('http') ? src : `${BASE}/uploads/${src}`)
    : null;
  const initials = (name || '?').split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0,2);
  const c = color || '#3B82F6';
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%', flexShrink:0,
      background: resolved ? 'transparent' : `linear-gradient(135deg,${c},${c}aa)`,
      display:'flex', alignItems:'center', justifyContent:'center',
      fontSize:size*0.34, fontWeight:800, color:'#EFF6FF',
      overflow:'hidden',
      boxShadow: ring ? `0 0 0 2px rgba(59,130,246,0.40), 0 0 0 4px rgba(59,130,246,0.10)` : undefined,
    }}>
      {resolved
        ? <img src={resolved} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
        : initials}
    </div>
  );
}

/* ── Alert banner ─────────────────────────── */
export function Alert({ type = 'info', children }) {
  const config = {
    info:    { bg:'rgba(59,130,246,0.10)',  border:'rgba(59,130,246,0.25)', color:'#60A5FA', icon:'ℹ' },
    success: { bg:'rgba(16,185,129,0.10)',  border:'rgba(16,185,129,0.25)', color:'#10B981', icon:'✓' },
    warning: { bg:'rgba(245,158,11,0.10)',  border:'rgba(245,158,11,0.25)', color:'#F59E0B', icon:'⚠' },
    error:   { bg:'rgba(239,68,68,0.10)',   border:'rgba(239,68,68,0.25)',  color:'#EF4444', icon:'✕' },
  };
  const cfg = config[type] || config.info;
  return (
    <div style={{
      background:cfg.bg, border:`1px solid ${cfg.border}`,
      borderRadius:12, padding:'12px 16px',
      display:'flex', alignItems:'flex-start', gap:10,
      fontSize:13, color:cfg.color, fontWeight:600,
    }}>
      <span style={{ flexShrink:0, marginTop:1 }}>{cfg.icon}</span>
      <span style={{ color:'rgba(239,246,255,0.80)', fontWeight:500 }}>{children}</span>
    </div>
  );
}
