import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, FormInput, Btn, inputStyle } from '../../components/common/UI';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CITIES = [
  ['Tunis','47'], ['Sousse','23'], ['Sfax','18'], ['Monastir','12'], ['Ariana','9'],
];

const STATS = [
  { n:'500+', l:'Colocataires' },
  { n:'26',   l:'Villes' },
  { n:'98%',  l:'Satisfaction' },
];

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [err, setErr]         = useState({});
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const navigate  = useNavigate();
  const { login } = useAuth();

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  const upd = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErr(p => ({ ...p, [k]: null })); };

  const submit = async () => {
    const e = {};
    if (!form.email)    e.email    = 'Email requis';
    if (!form.password) e.password = 'Mot de passe requis';
    if (Object.keys(e).length) { setErr(e); return; }
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data.token, res.data.user);
      if (res.data.user?.roles?.includes('ROLE_ADMIN')) navigate('/admin');
      else navigate('/home');
    } catch (ex) {
      setErr({ api: ex.response?.data?.message || 'Email ou mot de passe incorrect' });
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'100vh', background:'#030912', display:'flex', overflow:'hidden', position:'relative' }}>

      {/* ── Layered background ── */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', width:900, height:900, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,0.14) 0%,transparent 65%)', top:-350, left:-250, animation:'orbDrift 14s ease-in-out infinite alternate' }}/>
        <div style={{ position:'absolute', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,211,238,0.09) 0%,transparent 65%)', bottom:-150, right:50, animation:'orbDrift 18s ease-in-out infinite alternate-reverse' }}/>
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(129,140,248,0.07) 0%,transparent 65%)', top:'45%', left:'45%' }}/>

        {/* Subtle grid */}
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.018 }}>
          <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0L0 0 0 60" fill="none" stroke="#3B82F6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#g)"/>
        </svg>

        {/* Diagonal glow line */}
        <div style={{
          position:'absolute', top:0, left:'50%', width:1, height:'100%',
          background:'linear-gradient(180deg,transparent,rgba(59,130,246,0.12),rgba(34,211,238,0.08),transparent)',
          transform:'translateX(-50%)',
        }}/>
      </div>

      {/* ── Left panel ── */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column', justifyContent:'center',
        padding:'60px 70px', position:'relative', zIndex:1,
        minWidth:0,
      }}>
        <div className={mounted ? 'animate-fadeUp' : ''} style={{ animationDelay:'0s' }}>
          <Logo size={44} />
        </div>

        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop:52, animationDelay:'.12s' }}>
          <div style={{ fontSize:52, fontWeight:900, color:'#EFF6FF', lineHeight:1.08, letterSpacing:'-2.5px', fontFamily:"'Playfair Display',serif" }}>
            Bienvenue<br />sur{' '}
            <span style={{ background:'linear-gradient(135deg,#3B82F6 30%,#22D3EE 80%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              BINOMI.
            </span>
          </div>
          <p style={{ fontSize:15, color:'rgba(147,197,253,0.65)', lineHeight:1.85, maxWidth:400, marginTop:18, fontWeight:400 }}>
            La première plateforme tunisienne de colocation intelligente. Tunis, Sousse, Sfax, Monastir et 22 autres villes.
          </p>
        </div>

        {/* City cards */}
        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop:36, maxWidth:440, animationDelay:'.24s' }}>
          <div style={{
            background:'rgba(59,130,246,0.065)',
            border:'1px solid rgba(96,165,250,0.16)',
            borderRadius:18, padding:'18px 22px',
            backdropFilter:'blur(20px)',
            boxShadow:'inset 0 1px 0 rgba(255,255,255,0.04)',
          }}>
            <div style={{ fontSize:10, color:'rgba(96,165,250,0.70)', marginBottom:14, fontWeight:800, letterSpacing:'1px', textTransform:'uppercase', display:'flex', alignItems:'center', gap:7 }}>
              <span style={{ width:5, height:5, borderRadius:'50%', background:'#10B981', display:'inline-block', boxShadow:'0 0 6px rgba(16,185,129,0.60)', animation:'pulse 2s infinite' }}/>
              Logements actifs en Tunisie
            </div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {CITIES.map(([v,n]) => (
                <div key={v} style={{
                  background:'rgba(59,130,246,0.10)', border:'1px solid rgba(96,165,250,0.18)',
                  borderRadius:10, padding:'8px 14px', transition:'all .18s', cursor:'default',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background='rgba(59,130,246,0.18)'; e.currentTarget.style.borderColor='rgba(96,165,250,0.35)'; e.currentTarget.style.transform='translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='rgba(59,130,246,0.10)'; e.currentTarget.style.borderColor='rgba(96,165,250,0.18)'; e.currentTarget.style.transform='none'; }}
                >
                  <div style={{ fontSize:12, fontWeight:700, color:'#EFF6FF' }}>{v}</div>
                  <div style={{ fontSize:10, color:'#60A5FA', marginTop:1, fontWeight:600 }}>{n} offres</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop:28, display:'flex', gap:28, animationDelay:'.36s' }}>
          {STATS.map(({ n, l }) => (
            <div key={l}>
              <div style={{ fontSize:24, fontWeight:900, color:'#22D3EE', letterSpacing:'-1px', fontFamily:"'Playfair Display',serif", lineHeight:1 }}>{n}</div>
              <div style={{ fontSize:11, color:'rgba(147,197,253,0.50)', fontWeight:600, marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Bottom badge */}
        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop:40, animationDelay:'.48s' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.22)', borderRadius:10, padding:'8px 14px' }}>
            <svg width="13" height="13" fill="none" stroke="#10B981" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span style={{ fontSize:12, color:'#10B981', fontWeight:700 }}>Chiffrement SSL & données sécurisées</span>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div style={{
        width:500, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'40px 50px', position:'relative', zIndex:1,
        borderLeft:'1px solid rgba(59,130,246,0.10)',
        background:'rgba(3,9,18,0.40)',
        backdropFilter:'blur(8px)',
      }}>
        <div style={{ width:'100%', animationDelay:'.06s' }} className={mounted ? 'animate-fadeLeft' : ''}>
          <div style={{
            background:'rgba(7,22,48,0.85)',
            border:'1px solid rgba(96,165,250,0.18)',
            borderRadius:26, padding:'44px 40px',
            backdropFilter:'blur(32px)',
            boxShadow:'0 32px 100px rgba(2,8,20,0.85), 0 0 0 1px rgba(59,130,246,0.08), inset 0 1px 0 rgba(96,165,250,0.10)',
            position:'relative', overflow:'hidden',
          }}>
            {/* Corner glow */}
            <div style={{ position:'absolute', top:-60, right:-40, width:160, height:160, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,211,238,0.10) 0%,transparent 70%)', pointerEvents:'none' }}/>

            {/* Top gradient accent */}
            <div style={{ height:3, background:'linear-gradient(90deg,#3B82F6,#22D3EE,#818CF8)', borderRadius:99, marginBottom:34 }}/>

            <h2 style={{ fontSize:27, fontWeight:900, color:'#EFF6FF', letterSpacing:'-0.8px', marginBottom:5, fontFamily:"'Playfair Display',serif" }}>
              Bon retour 👋
            </h2>
            <p style={{ fontSize:13, color:'rgba(147,197,253,0.55)', marginBottom:30, lineHeight:1.6 }}>
              Connectez-vous à votre espace BINOMI
            </p>

            {/* Email */}
            <FormInput label="Adresse email" error={err.email} required>
              <div style={{ position:'relative' }}>
                <svg width="14" height="14" fill="none" stroke="rgba(96,165,250,0.45)" strokeWidth="2" viewBox="0 0 24 24" style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={form.email}
                  onChange={e => upd('email', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submit()}
                  style={{ ...inputStyle(err.email), paddingLeft:38 }}
                />
              </div>
            </FormInput>

            {/* Password */}
            <FormInput label="Mot de passe" error={err.password} required>
              <div style={{ position:'relative' }}>
                <svg width="14" height="14" fill="none" stroke="rgba(96,165,250,0.45)" strokeWidth="2" viewBox="0 0 24 24" style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => upd('password', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submit()}
                  style={{ ...inputStyle(err.password), paddingLeft:38, paddingRight:40 }}
                />
                <button onClick={() => setShowPw(s => !s)} style={{
                  position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                  background:'none', border:'none', cursor:'pointer',
                  color:'rgba(96,165,250,0.45)', padding:2,
                  transition:'color .15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.color='rgba(96,165,250,0.80)'}
                  onMouseLeave={e => e.currentTarget.style.color='rgba(96,165,250,0.45)'}
                >
                  {showPw
                    ? <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </FormInput>

            {/* Forgot password */}
            <div style={{ textAlign:'right', marginTop:-8, marginBottom:24 }}>
              <span style={{ fontSize:12, color:'rgba(96,165,250,0.65)', cursor:'pointer', fontWeight:600, transition:'color .15s' }}
                onMouseEnter={e => e.currentTarget.style.color='#60A5FA'}
                onMouseLeave={e => e.currentTarget.style.color='rgba(96,165,250,0.65)'}
              >
                Mot de passe oublié ?
              </span>
            </div>

            {/* API error */}
            {err.api && (
              <div style={{
                fontSize:13, color:'#f87171', textAlign:'center', marginBottom:16,
                background:'rgba(248,113,113,0.09)', border:'1px solid rgba(248,113,113,0.22)',
                borderRadius:12, padding:'12px 16px',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              }}>
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {err.api}
              </div>
            )}

            <Btn full size="lg" onClick={submit} loading={loading}>
              {loading ? 'Connexion...' : 'Se connecter →'}
            </Btn>

            {/* Divider */}
            <div style={{ display:'flex', alignItems:'center', gap:12, margin:'24px 0 20px' }}>
              <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.10)' }}/>
              <span style={{ fontSize:11, color:'rgba(96,165,250,0.35)', fontWeight:600 }}>ou</span>
              <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.10)' }}/>
            </div>

            <div style={{ textAlign:'center', fontSize:13, color:'rgba(147,197,253,0.55)' }}>
              Pas encore inscrit ?{' '}
              <Link to="/signup" style={{ color:'#60A5FA', fontWeight:700, transition:'color .15s' }}
                onMouseEnter={e => e.currentTarget.style.color='#22D3EE'}
                onMouseLeave={e => e.currentTarget.style.color='#60A5FA'}
              >
                Créer un compte →
              </Link>
            </div>

            {/* Bottom trust bar */}
            <div style={{ marginTop:24, display:'flex', alignItems:'center', justifyContent:'center', gap:14 }}>
              {[
                { icon:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>, label:'Sécurisé' },
                { icon:<><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>, label:'Chiffré' },
                { icon:<polyline points="20 6 9 17 4 12"/>, label:'Vérifié' },
              ].map(({ icon, label }) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:5, fontSize:10, color:'rgba(147,197,253,0.35)', fontWeight:600 }}>
                  <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">{icon}</svg>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
