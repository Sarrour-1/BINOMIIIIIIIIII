import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Logo, Btn } from '../../components/common/UI';
import { authAPI } from '../../services/api';

export default function VerifyEmail() {
  const [code, setCode]       = useState(['','','','','','']);
  const [err, setErr]         = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCd]    = useState(60);
  const [resent, setResent]   = useState(false);
  const inputs = useRef([]);
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email || '';

  useEffect(() => {
    if (countdown > 0) { const t = setTimeout(() => setCd(c=>c-1), 1000); return () => clearTimeout(t); }
  }, [countdown]);

  const handleKey = (i, val) => {
    const n = [...code]; n[i] = val.slice(-1); setCode(n);
    if (val && i<5) inputs.current[i+1]?.focus();
    if (!val && i>0) inputs.current[i-1]?.focus();
  };

  const handlePaste = e => {
    const p = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);
    if (p.length===6) { setCode(p.split('')); inputs.current[5]?.focus(); }
    e.preventDefault();
  };

  const verify = async () => {
    const full = code.join('');
    if (full.length!==6) { setErr('Veuillez saisir les 6 chiffres'); return; }
    setLoading(true);
    try {
      await authAPI.verify({ email, code: full });
      navigate('/chatbot', { state: { fromRegister: true } });
    } catch {
      setErr('Code incorrect ou expiré'); setCode(['','','','','','']); inputs.current[0]?.focus();
    }
    setLoading(false);
  };

  const resend = async () => {
    if (countdown > 0) return;
    await authAPI.resend({ email });
    setResent(true); setCd(60); setCode(['','','','','','']); setErr(''); inputs.current[0]?.focus();
  };

  return (
    <div style={{ minHeight:'100vh', background:'#030912', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden' }}>
      {/* BG */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', width:700, height:700, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,0.14) 0%,transparent 65%)', top:'50%', left:'50%', transform:'translate(-50%,-50%)' }}/>
        <div style={{ position:'absolute', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,211,238,0.09) 0%,transparent 65%)', bottom:'10%', right:'10%' }}/>
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.02 }}>
          <defs><pattern id="gr3" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0L0 0 0 55" fill="none" stroke="#3B82F6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gr3)"/>
        </svg>
      </div>

      <div style={{ width:500, position:'relative', zIndex:1 }} className="animate-fadeUp">
        <div style={{ textAlign:'center', marginBottom:32 }}><Logo size={38}/></div>

        <div style={{
          background:'rgba(7,22,48,0.82)',
          border:'1px solid rgba(96,165,250,0.20)',
          borderRadius:26, padding:'46px 44px',
          backdropFilter:'blur(24px)',
          boxShadow:'0 24px 80px rgba(2,8,20,0.80), inset 0 1px 0 rgba(96,165,250,0.10)',
        }}>
          {/* Accent line */}
          <div style={{ height:3, background:'linear-gradient(90deg,#3B82F6,#22D3EE,#818CF8)', borderRadius:2, marginBottom:36 }}/>

          {/* Icon */}
          <div style={{
            width:70, height:70, borderRadius:'50%',
            background:'linear-gradient(135deg,#2563EB,#22D3EE)',
            display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 24px',
            boxShadow:'0 8px 32px rgba(59,130,246,0.50), 0 0 0 1px rgba(34,211,238,0.25)',
            animation:'floatUp 3s ease-in-out infinite',
          }}>
            <svg width="32" height="32" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>

          <h2 style={{ fontSize:26, fontWeight:900, color:'#EFF6FF', letterSpacing:'-0.7px', textAlign:'center', marginBottom:8, fontFamily:"'Playfair Display',serif" }}>
            Vérifiez votre email
          </h2>
          <p style={{ fontSize:13, color:'rgba(147,197,253,0.60)', textAlign:'center', lineHeight:1.6, marginBottom:6 }}>
            Un code à <strong style={{ color:'#EFF6FF' }}>6 chiffres</strong> a été envoyé à
          </p>
          <p style={{ fontSize:14, fontWeight:700, textAlign:'center', color:'#60A5FA', marginBottom:32 }}>{email}</p>

          {/* OTP inputs */}
          <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:24 }} onPaste={handlePaste}>
            {code.map((c,i) => (
              <input key={i} ref={el=>inputs.current[i]=el} type="text" inputMode="numeric" maxLength={1} value={c}
                onChange={e=>handleKey(i,e.target.value)}
                onKeyDown={e=>{if(e.key==='Backspace'&&!code[i]&&i>0)inputs.current[i-1]?.focus();}}
                style={{
                  width:56, height:64, borderRadius:14,
                  background: c ? 'rgba(59,130,246,0.20)' : 'rgba(7,22,48,0.80)',
                  border: `2px solid ${c ? '#3B82F6' : 'rgba(96,165,250,0.20)'}`,
                  textAlign:'center', fontSize:26, fontWeight:800, color:'#EFF6FF',
                  outline:'none', transition:'all .2s', fontFamily:"'Playfair Display',serif",
                  boxShadow: c ? '0 0 0 3px rgba(59,130,246,0.20), 0 0 20px rgba(59,130,246,0.25)' : 'none',
                }}
              />
            ))}
          </div>

          {err && (
            <div style={{ background:'rgba(239,68,68,0.10)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:10, padding:'10px 16px', textAlign:'center', fontSize:12, color:'#f87171', marginBottom:16 }}>
              ⚠ {err}
            </div>
          )}
          {resent && (
            <div style={{ background:'rgba(16,185,129,0.10)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:10, padding:'10px 16px', textAlign:'center', fontSize:12, color:'#10B981', marginBottom:16 }}>
              ✓ Code renvoyé avec succès
            </div>
          )}

          <Btn full size="lg" onClick={verify} disabled={loading||code.join('').length!==6}>
            {loading ? 'Vérification...' : 'Confirmer le code →'}
          </Btn>

          <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'rgba(147,197,253,0.55)' }}>
            Pas reçu ?{' '}
            <span onClick={resend} style={{
              color: countdown>0 ? 'rgba(96,165,250,0.35)' : '#60A5FA',
              fontWeight:700, cursor:countdown>0?'not-allowed':'pointer', transition:'color .2s',
            }}>
              {countdown>0 ? `Renvoyer dans ${countdown}s` : 'Renvoyer le code'}
            </span>
          </div>
          <div style={{ textAlign:'center', marginTop:10 }}>
            <span style={{ fontSize:12, color:'rgba(96,165,250,0.40)', cursor:'pointer' }} onClick={()=>navigate('/signup')}>
              Modifier l'adresse email
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
