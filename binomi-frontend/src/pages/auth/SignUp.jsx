import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, FormInput, Btn, inputStyle } from '../../components/common/UI';
import { authAPI } from '../../services/api';

const VILLES = ['Tunis','Sfax','Sousse','Monastir','Bizerte','Nabeul','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Gabès','Gafsa','Djerba','Mahdia','Zaghouan','Béja','Jendouba','Le Kef','Sidi Bouzid','Siliana','Tozeur','Tataouine','Médenine','Kebili'];

export default function SignUp() {
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', cin:'', ville:'', password:'', confirm:'', role:'', genre:'' });
  const [err, setErr]   = useState({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);
  const upd = (k,v) => { setForm(p => ({...p,[k]:v})); setErr(p => ({...p,[k]:null})); };

  const validate = () => {
    const e = {};
    if (step===1) { if(!form.firstName) e.firstName='Requis'; if(!form.lastName) e.lastName='Requis'; if(!form.cin||form.cin.length!==8) e.cin='8 chiffres'; if(!form.genre) e.genre='Requis'; if(!form.role) e.role='Requis'; }
    if (step===2) { if(!form.email||!/\S+@\S+\.\S+/.test(form.email)) e.email='Email invalide'; if(!form.phone||!/^[0-9]{8}$/.test(form.phone)) e.phone='8 chiffres'; if(!form.ville) e.ville='Requis'; }
    if (step===3) { if(!form.password||form.password.length<8) e.password='Min. 8 caractères'; if(form.password!==form.confirm) e.confirm='Ne correspondent pas'; }
    return e;
  };

  const next = () => {
    const e = validate();
    if (Object.keys(e).length) { setErr(e); return; }
    if (step < 3) { setStep(s=>s+1); setErr({}); } else submit();
  };

  const submit = async () => {
    setLoading(true);
    try {
      await authAPI.register(form);
      navigate('/verify', { state: { email: form.email } });
    } catch (ex) {
      setErr({ api: ex.response?.data?.message || "Erreur lors de l'inscription" });
    }
    setLoading(false);
  };

  const steps = ['Identité','Coordonnées','Sécurité'];

  const selStyle = (hasVal, hasErr) => ({
    width:'100%',
    background: hasVal ? 'rgba(59,130,246,0.12)' : 'rgba(7,22,48,0.70)',
    border:`1.5px solid ${hasErr?'#f87171':'rgba(96,165,250,0.22)'}`,
    borderRadius:11, padding:'11px 13px', fontSize:13,
    color: hasVal ? '#EFF6FF' : 'rgba(96,165,250,0.50)', outline:'none', cursor:'pointer', appearance:'none',
  });

  return (
    <div style={{ minHeight:'100vh', background:'#030912', display:'flex', overflow:'hidden', position:'relative' }}>
      {/* Animated mesh */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', width:800, height:800, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,0.10) 0%,transparent 65%)', top:-300, right:-250 }} />
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(129,140,248,0.08) 0%,transparent 65%)', bottom:50, left:100 }} />
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.025 }}>
          <defs><pattern id="gr2" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0L0 0 0 55" fill="none" stroke="#3B82F6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gr2)"/>
        </svg>
      </div>

      {/* Left */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 70px', position:'relative', zIndex:1 }}>
        <div className={mounted?'animate-fadeUp':''}><Logo size={42}/></div>
        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:52, animationDelay:'.15s' }}>
          <div style={{ fontSize:46, fontWeight:900, color:'#EFF6FF', lineHeight:1.1, letterSpacing:'-2px', fontFamily:"'Playfair Display',serif" }}>
            Votre chez-vous<br/>
            <span style={{ background:'linear-gradient(135deg,#3B82F6,#22D3EE)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>en Tunisie.</span>
          </div>
          <p style={{ fontSize:15, color:'rgba(147,197,253,0.65)', lineHeight:1.8, maxWidth:380, marginTop:18 }}>
            BINOMI connecte étudiants et jeunes professionnels tunisiens pour vivre en colocation sereine, organisée et équitable.
          </p>
        </div>

        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:36, display:'grid', gridTemplateColumns:'1fr 1fr', gap:11, maxWidth:380, animationDelay:'.28s' }}>
          {[['26 villes','De Tunis à Djerba'],['Étudiants & Pros','ISET, UTT, Grandes Écoles'],['Vérification CIN','Identité sécurisée'],['IA de matching','Colocs compatibles']].map(([t,s],i)=>(
            <div key={i} style={{ background:'rgba(59,130,246,0.07)', border:'1px solid rgba(96,165,250,0.16)', borderRadius:14, padding:'13px 15px', backdropFilter:'blur(12px)' }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#EFF6FF', marginBottom:3 }}>{t}</div>
              <div style={{ fontSize:11, color:'rgba(147,197,253,0.60)' }}>{s}</div>
            </div>
          ))}
        </div>

        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:32, animationDelay:'.4s' }}>
          <div style={{ fontSize:10, color:'rgba(96,165,250,0.45)', letterSpacing:'1.5px', textTransform:'uppercase', marginBottom:14, fontWeight:700 }}>Processus d'inscription</div>
          {[['01','Créer votre compte','Identité CIN, coordonnées, mot de passe'],['02','Vérifier votre email','Code à 6 chiffres envoyé instantanément'],['03','Compléter votre profil','Chatbot IA pour un matching optimal'],['04','Trouver votre colocation','Logements filtrés selon vos préférences']].map(([n,t,s],i)=>(
            <div key={i} style={{ display:'flex', gap:13, marginBottom:12, alignItems:'flex-start' }}>
              <div style={{ width:28, height:28, borderRadius:8, background:'rgba(59,130,246,0.12)', border:'1px solid rgba(96,165,250,0.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:800, color:'#60A5FA', flexShrink:0, fontFamily:"'Playfair Display',serif" }}>{n}</div>
              <div><div style={{ fontSize:13, fontWeight:600, color:'#EFF6FF' }}>{t}</div><div style={{ fontSize:11, color:'rgba(147,197,253,0.55)' }}>{s}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div style={{ width:510, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 44px', position:'relative', zIndex:1 }}>
        <div style={{ width:'100%' }} className={mounted?'animate-fadeUp':''}>
          <div style={{
            background:'rgba(7,22,48,0.80)',
            border:'1px solid rgba(96,165,250,0.20)',
            borderRadius:26, padding:'40px 40px',
            backdropFilter:'blur(24px)',
            boxShadow:'0 24px 80px rgba(2,8,20,0.80), inset 0 1px 0 rgba(96,165,250,0.10)',
          }}>
            {/* Accent line */}
            <div style={{ height:3, background:'linear-gradient(90deg,#3B82F6,#22D3EE,#818CF8)', borderRadius:2, marginBottom:28 }}/>

            {/* Stepper */}
            <div style={{ display:'flex', alignItems:'center', marginBottom:26 }}>
              {steps.map((s,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', flex:i<steps.length-1?1:0 }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                    <div style={{
                      width:30, height:30, borderRadius:'50%',
                      background: step>i+1 ? 'linear-gradient(135deg,#3B82F6,#22D3EE)' : step===i+1 ? 'linear-gradient(135deg,#2563EB,#3B82F6)' : 'rgba(7,22,48,0.90)',
                      border:`2px solid ${step>=i+1 ? '#3B82F6' : 'rgba(96,165,250,0.18)'}`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:11, fontWeight:700,
                      color: step>=i+1 ? '#fff' : 'rgba(96,165,250,0.40)',
                      transition:'all .3s',
                      boxShadow: step===i+1 ? '0 0 16px rgba(59,130,246,0.40)' : 'none',
                    }}>
                      {step>i+1 ? '✓' : i+1}
                    </div>
                    <div style={{ fontSize:9, color:step===i+1?'#60A5FA':'rgba(96,165,250,0.35)', fontWeight:step===i+1?700:400, whiteSpace:'nowrap', letterSpacing:'0.5px' }}>{s}</div>
                  </div>
                  {i<steps.length-1 && <div style={{ flex:1, height:2, background:step>i+1?'rgba(59,130,246,0.60)':'rgba(96,165,250,0.14)', margin:'0 7px', marginBottom:18, borderRadius:2, transition:'background .3s' }}/>}
                </div>
              ))}
            </div>

            <h2 style={{ fontSize:22, fontWeight:900, color:'#EFF6FF', letterSpacing:'-0.6px', marginBottom:4, fontFamily:"'Playfair Display',serif" }}>
              {step===1?'Votre identité':step===2?'Vos coordonnées':'Sécurité du compte'}
            </h2>
            <p style={{ fontSize:12, color:'rgba(147,197,253,0.55)', marginBottom:20 }}>
              {step===1?'Informations personnelles vérifiées via CIN':step===2?'Votre email recevra un code de confirmation':'Protégez votre compte avec un mot de passe fort'}
            </p>

            {step===1 && <>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <FormInput label="Prénom" error={err.firstName} required>
                  <input value={form.firstName} onChange={e=>upd('firstName',e.target.value)} placeholder="Mohamed" style={inputStyle(err.firstName)} />
                </FormInput>
                <FormInput label="Nom" error={err.lastName} required>
                  <input value={form.lastName} onChange={e=>upd('lastName',e.target.value)} placeholder="Ben Ali" style={inputStyle(err.lastName)} />
                </FormInput>
              </div>
              <FormInput label="Numéro CIN" error={err.cin} required>
                <input value={form.cin} onChange={e=>upd('cin',e.target.value.replace(/\D/g,'').slice(0,8))} placeholder="12345678" style={inputStyle(err.cin)} />
              </FormInput>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:10, fontWeight:700, color:err.genre?'#f87171':'#60A5FA', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Genre <span style={{ color:'rgba(96,165,250,0.45)' }}>*</span></div>
                  <div style={{ display:'flex', gap:8 }}>
                    {['Homme','Femme'].map(g => (
                      <div key={g} onClick={()=>upd('genre',g)} style={{ flex:1, padding:'10px', borderRadius:11, border:`1.5px solid ${form.genre===g?'#3B82F6':'rgba(96,165,250,0.18)'}`, background:form.genre===g?'rgba(59,130,246,0.18)':'rgba(7,22,48,0.70)', cursor:'pointer', textAlign:'center', fontSize:12, fontWeight:600, color:form.genre===g?'#EFF6FF':'rgba(147,197,253,0.50)', transition:'all .2s', boxShadow:form.genre===g?'0 0 12px rgba(59,130,246,0.25)':'none' }}>
                        {g}
                      </div>
                    ))}
                  </div>
                  {err.genre && <div style={{ fontSize:11, color:'#f87171', marginTop:5 }}>⚠ {err.genre}</div>}
                </div>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:10, fontWeight:700, color:err.role?'#f87171':'#60A5FA', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Statut <span style={{ color:'rgba(96,165,250,0.45)' }}>*</span></div>
                  <select value={form.role} onChange={e=>upd('role',e.target.value)} style={selStyle(!!form.role, !!err.role)}>
                    <option value="" disabled>Choisir...</option>
                    <option value="STUDENT">Étudiant(e)</option>
                    <option value="WORKER">Jeune travailleur(se)</option>
                  </select>
                  {err.role && <div style={{ fontSize:11, color:'#f87171', marginTop:5 }}>⚠ {err.role}</div>}
                </div>
              </div>
            </>}

            {step===2 && <>
              <FormInput label="Adresse email" error={err.email} required>
                <input type="email" value={form.email} onChange={e=>upd('email',e.target.value)} placeholder="votre@email.com" style={inputStyle(err.email)} />
              </FormInput>
              <FormInput label="Téléphone" error={err.phone} required>
                <input value={form.phone} onChange={e=>upd('phone',e.target.value.replace(/\D/g,'').slice(0,8))} placeholder="20 123 456" style={inputStyle(err.phone)} />
              </FormInput>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:10, fontWeight:700, color:err.ville?'#f87171':'#60A5FA', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Ville <span style={{ color:'rgba(96,165,250,0.45)' }}>*</span></div>
                <select value={form.ville} onChange={e=>upd('ville',e.target.value)} style={selStyle(!!form.ville, !!err.ville)}>
                  <option value="" disabled>Sélectionner votre ville...</option>
                  {VILLES.map(v=><option key={v} value={v}>{v}</option>)}
                </select>
                {err.ville && <div style={{ fontSize:11, color:'#f87171', marginTop:5 }}>⚠ {err.ville}</div>}
              </div>
              <div style={{ background:'rgba(59,130,246,0.07)', border:'1px solid rgba(96,165,250,0.20)', borderRadius:12, padding:'12px 16px' }}>
                <div style={{ fontSize:12, color:'rgba(147,197,253,0.75)', lineHeight:1.6 }}>Un <strong style={{ color:'#EFF6FF' }}>code de vérification à 6 chiffres</strong> sera envoyé sur votre email après inscription. Valable 10 minutes.</div>
              </div>
            </>}

            {step===3 && <>
              <FormInput label="Mot de passe" error={err.password} required>
                <input type="password" value={form.password} onChange={e=>upd('password',e.target.value)} placeholder="••••••••" style={inputStyle(err.password)} />
              </FormInput>
              {form.password && (
                <div style={{ marginTop:-8, marginBottom:14 }}>
                  <div style={{ display:'flex', gap:3, marginBottom:5 }}>
                    {[8,12,16].map((len,i) => <div key={i} style={{ flex:1, height:4, borderRadius:4, background:form.password.length>=len?['#EF4444','#F59E0B','#22D3EE'][i]:'rgba(96,165,250,0.12)', transition:'background .3s' }}/>)}
                  </div>
                  <div style={{ fontSize:10, color:form.password.length<8?'#EF4444':form.password.length<12?'#F59E0B':'#22D3EE' }}>
                    {form.password.length<8?'Trop court':form.password.length<12?'Acceptable':'Fort'}
                  </div>
                </div>
              )}
              <FormInput label="Confirmer le mot de passe" error={err.confirm} required>
                <input type="password" value={form.confirm} onChange={e=>upd('confirm',e.target.value)} placeholder="••••••••" style={inputStyle(err.confirm)} />
              </FormInput>
              <div style={{ background:'rgba(59,130,246,0.06)', border:'1px solid rgba(96,165,250,0.16)', borderRadius:12, padding:'12px 16px', marginBottom:6 }}>
                <div style={{ fontSize:12, color:'rgba(147,197,253,0.60)', lineHeight:1.7 }}>
                  En créant un compte, vous acceptez les <span style={{ color:'#60A5FA', cursor:'pointer', fontWeight:600 }}>Conditions d'Utilisation</span> et la <span style={{ color:'#60A5FA', cursor:'pointer', fontWeight:600 }}>Politique de Confidentialité</span> de BINOMI.
                </div>
              </div>
            </>}

            {err.api && <div style={{ fontSize:12, color:'#f87171', textAlign:'center', marginBottom:14, background:'rgba(248,113,113,0.10)', border:'1px solid rgba(248,113,113,0.25)', borderRadius:10, padding:'10px 14px' }}>⚠ {err.api}</div>}

            <div style={{ display:'flex', gap:10, marginTop:10 }}>
              {step>1 && <Btn variant="ghost" onClick={()=>setStep(s=>s-1)}>Retour</Btn>}
              <Btn full={step===1} onClick={next} disabled={loading} size="lg">
                {loading ? 'Création...' : step<3 ? 'Continuer →' : 'Créer mon compte'}
              </Btn>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:12, margin:'18px 0 14px' }}>
              <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.12)' }}/>
              <span style={{ fontSize:11, color:'rgba(96,165,250,0.35)' }}>ou</span>
              <div style={{ flex:1, height:1, background:'rgba(96,165,250,0.12)' }}/>
            </div>
            <div style={{ textAlign:'center', fontSize:13, color:'rgba(147,197,253,0.55)' }}>
              Déjà inscrit ? <Link to="/login" style={{ color:'#60A5FA', fontWeight:700 }}>Se connecter</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
