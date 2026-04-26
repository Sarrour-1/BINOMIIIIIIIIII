import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo, Btn } from '../../components/common/UI';
import { userAPI } from '../../services/api';

const QUESTIONS = [
  { id:'budget',    q:'Quel est votre budget mensuel pour le loyer ?',            type:'choice', opts:['Moins de 300 DT','300 – 500 DT','500 – 800 DT','Plus de 800 DT'] },
  { id:'ville',     q:'Dans quelle ville recherchez-vous un logement ?',           type:'choice', opts:['Tunis (centre)','Ariana / Ben Arous','Sousse / Monastir','Sfax','Autre ville'] },
  { id:'colocs',    q:'Combien de binômes souhaitez-vous avoir ?',                 type:'choice', opts:['1 binôme (2 au total)','2 binômes (3 au total)','3 binômes (4 au total)','4 binômes (5 au total)'] },
  { id:'horaire',   q:'Êtes-vous plutôt du matin ou du soir ?',                    type:'choice', opts:['Morning person – je me lève tôt','Night person – je veille tard','Horaires équilibrés','Horaires variables / décalés'] },
  { id:'ambiance',  q:'Quelle ambiance de colocation vous correspond ?',           type:'choice', opts:['Calme et studieux','Sociable et animé','Équilibré','Peu importe'] },
  { id:'proprete',  q:'Quel est votre rapport avec la propreté ?',                 type:'choice', opts:['Très rigoureux – tout doit être rangé','Organisé mais flexible','Détendu – pas de problème','J\'adapte à mes colocs'] },
  { id:'cuisine',   q:'Cuisinez-vous souvent à la maison ?',                       type:'choice', opts:['Oui, tous les jours','Quelques fois par semaine','Rarement','Jamais – je mange dehors'] },
  { id:'fumeur',    q:'Quelle est votre situation par rapport au tabac ?',         type:'choice', opts:['Non-fumeur','Fumeur (uniquement à l\'extérieur)','Peu importe','Allergique à la fumée'] },
  { id:'animaux',   q:'Quelle est votre position concernant les animaux ?',        type:'choice', opts:['J\'ai un animal','Allergique aux animaux','Pas de problème','Je préfère sans animal'] },
  { id:'bio',       q:'En quelques mots, décrivez-vous en tant que colocataire', type:'text',   placeholder:'Ex : Je suis ordonné, calme, étudiant en 3ème année à l\'ENIT...' },
];

export default function ChatbotProfile() {
  const [messages, setMessages] = useState([
    { from:'bot', text:'Ahlan ! Je suis l\'assistant BINOMI. Je vais vous poser quelques questions pour comprendre votre profil et vous proposer les meilleures colocations disponibles en Tunisie.' },
    { from:'bot', text:'Cela prend environ 3 minutes. Commençons !' },
  ]);
  const [qIdx, setQIdx]         = useState(0);
  const [answers, setAnswers]   = useState({});
  const [textVal, setTextVal]   = useState('');
  const [phase, setPhase]       = useState('asking');
  const [typing, setTyping]     = useState(false);
  const [inputActive, setInput] = useState(false);
  const [mounted, setMounted]   = useState(false);
  const scrollRef = useRef(null);
  const navigate  = useNavigate();

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);
  useEffect(() => { setTimeout(() => setInput(true), 1400); }, []);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, typing]);

  const addBot = (text, cb) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(p => [...p, { from:'bot', text }]);
      if (cb) setTimeout(cb, 300);
    }, 900 + Math.random() * 500);
  };

  const answer = (val) => {
    const q = QUESTIONS[qIdx];
    const ans = { ...answers, [q.id]: val };
    setAnswers(ans);
    setMessages(p => [...p, { from:'user', text: val }]);
    setTextVal(''); setInput(false);
    const next = qIdx + 1;
    if (next < QUESTIONS.length) {
      setQIdx(next);
      addBot(QUESTIONS[next].q, () => setInput(true));
    } else {
      setPhase('done');
      addBot('Parfait ! Votre profil est maintenant complet. J\'analyse vos réponses pour trouver les colocations les plus compatibles.', () => {
        addBot('Vous allez maintenant découvrir les logements disponibles qui correspondent à votre profil.', async () => {
          try { await userAPI.updatePrefs(ans); } catch {}
        });
      });
    }
  };

  const currentQ = QUESTIONS[qIdx];

  return (
    <div style={{ minHeight:'100vh', background:'#111923', display:'flex' }}>
      {/* Sidebar */}
      <div style={{ width:290, background:'#071630', borderRight:'1px solid rgba(255,255,255,0.055)', display:'flex', flexDirection:'column', padding:'30px 26px', overflow:'hidden', position:'relative' }}>
        <div style={{ position:'absolute', bottom:-60, left:-60, width:240, height:240, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,211,238,.06) 0%,transparent 65%)', pointerEvents:'none' }}/>
        <div className={mounted?'animate-fadeUp':''}><Logo size={30}/></div>

        <div style={{ marginTop:36, animationDelay:'.2s' }} className={mounted?'animate-fadeUp':''}>
          <div style={{ fontSize:19, fontWeight:900, color:'#fff', lineHeight:1.2, marginBottom:10, fontFamily:"'Playfair Display',serif" }}>Complétez votre profil</div>
          <p style={{ fontSize:12, color:'#9CA3AF', lineHeight:1.7 }}>Notre IA pose les bonnes questions pour vous matcher avec les colocataires les plus compatibles en Tunisie.</p>
        </div>

        {/* Progress */}
        <div style={{ marginTop:28 }} className={mounted?'animate-fadeUp':''}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:7 }}>
            <span style={{ fontSize:10, color:'#6B7280', fontWeight:600 }}>Progression</span>
            <span style={{ fontSize:10, color:'#22D3EE', fontWeight:700 }}>{phase==='done'?100:Math.round((qIdx/QUESTIONS.length)*100)}%</span>
          </div>
          <div style={{ height:5, background:'rgba(255,255,255,0.06)', borderRadius:5, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${phase==='done'?100:Math.round((qIdx/QUESTIONS.length)*100)}%`, background:'linear-gradient(90deg,#22D3EE,#22A99D)', borderRadius:5, transition:'width .4s' }}/>
          </div>
        </div>

        {/* Questions list */}
        <div style={{ marginTop:24, flex:1, overflow:'auto' }}>
          {QUESTIONS.map((q,i) => (
            <div key={i} style={{ display:'flex', gap:9, marginBottom:9, alignItems:'flex-start' }}>
              <div style={{ width:19, height:19, borderRadius:'50%', background:i<qIdx||phase==='done'?'#22D3EE':i===qIdx?'rgba(34,211,238,0.25)':'rgba(255,255,255,0.06)', border:`1.5px solid ${i<=qIdx||phase==='done'?'#22D3EE':'rgba(255,255,255,0.1)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:800, color:i<qIdx||phase==='done'?'#fff':i===qIdx?'#22D3EE':'#6B7280', flexShrink:0, transition:'all .3s', marginTop:1 }}>
                {(i<qIdx||phase==='done') ? '✓' : i+1}
              </div>
              <div style={{ fontSize:10, color:i===qIdx&&phase!=='done'?'#fff':i<qIdx||phase==='done'?'#9CA3AF':'#6B7280', lineHeight:1.4, fontWeight:i===qIdx&&phase!=='done'?600:400, transition:'color .3s' }}>
                {q.q.split(' ').slice(0,5).join(' ')}...
              </div>
            </div>
          ))}
        </div>

        {phase === 'done' && (
          <div className="animate-fadeUp">
            <div style={{ background:'rgba(34,211,238,0.15)', border:'1px solid rgba(34,211,238,0.22)', borderRadius:13, padding:'13px 15px', marginBottom:12 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#22D3EE', marginBottom:3 }}>Profil complété</div>
              <div style={{ fontSize:10, color:'#9CA3AF' }}>Vos préférences ont été enregistrées</div>
            </div>
            <Btn full size="lg" onClick={()=>navigate('/home')}>Voir les logements</Btn>
          </div>
        )}
      </div>

      {/* Chat area */}
      <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
        {/* Header */}
        <div style={{ padding:'15px 26px', borderBottom:'1px solid rgba(255,255,255,0.055)', display:'flex', alignItems:'center', gap:13 }}>
          <div style={{ width:42, height:42, borderRadius:'50%', background:'linear-gradient(135deg,#22D3EE,#22A99D)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 15v2"/><path d="M16 15v2"/></svg>
          </div>
          <div>
            <div style={{ fontSize:14, fontWeight:700 }}>Assistant BINOMI</div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:'#10B981', animation:'pulse 2s ease-in-out infinite' }}/>
              <span style={{ fontSize:11, color:'#9CA3AF' }}>En ligne · IA de matching tunisien</span>
            </div>
          </div>
          {phase !== 'done' && (
            <div style={{ marginLeft:'auto', fontSize:11, color:'#6B7280', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:'4px 12px' }}>
              {qIdx}/{QUESTIONS.length} questions
            </div>
          )}
        </div>

        {/* Messages */}
        <div ref={scrollRef} style={{ flex:1, overflowY:'auto', padding:'22px 26px', display:'flex', flexDirection:'column', gap:10 }}>
          {messages.map((m,i) => (
            <div key={i} style={{ display:'flex', justifyContent:m.from==='user'?'flex-end':'flex-start' }} className="animate-fadeIn">
              {m.from==='bot' && (
                <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#22D3EE,#22A99D)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginRight:9, alignSelf:'flex-end' }}>
                  <svg width="14" height="14" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/></svg>
                </div>
              )}
              <div style={{ maxWidth:'64%', background:m.from==='bot'?'rgba(255,255,255,0.05)':'rgba(34,211,238,0.15)', border:`1px solid ${m.from==='bot'?'rgba(255,255,255,0.08)':'rgba(34,211,238,0.22)'}`, borderRadius:m.from==='bot'?'4px 16px 16px 16px':'16px 4px 16px 16px', padding:'11px 15px', fontSize:14, color:m.from==='bot'?'#E8EEF4':'#fff', lineHeight:1.55 }}>
                {m.text}
              </div>
            </div>
          ))}

          {typing && (
            <div style={{ display:'flex', alignItems:'flex-end', gap:9 }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#22D3EE,#22A99D)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="14" height="14" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/></svg>
              </div>
              <div style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'4px 16px 16px 16px', padding:'13px 16px', display:'flex', gap:5, alignItems:'center' }}>
                {[0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:'50%', background:'#22D3EE', animation:`typeDot 1.2s ease-in-out ${i*0.2}s infinite` }}/>)}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        {phase === 'asking' && inputActive && currentQ && (
          <div style={{ padding:'18px 26px', borderTop:'1px solid rgba(255,255,255,0.055)' }} className="animate-fadeUp">
            {currentQ.type === 'choice' ? (
              <div>
                <div style={{ fontSize:10, color:'#6B7280', marginBottom:9, letterSpacing:'0.5px', fontWeight:600, textTransform:'uppercase' }}>Choisissez votre réponse :</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {currentQ.opts.map((opt,i) => (
                    <button key={i} onClick={() => answer(opt)}
                      style={{ background:'rgba(255,255,255,0.05)', border:'1.5px solid rgba(255,255,255,0.12)', borderRadius:10, padding:'10px 17px', fontSize:13, color:'#fff', cursor:'pointer', fontWeight:500, transition:'all .18s', outline:'none' }}
                      onMouseEnter={e => { e.target.style.background='rgba(34,211,238,0.12)'; e.target.style.borderColor='#22D3EE'; e.target.style.color='#22D3EE'; }}
                      onMouseLeave={e => { e.target.style.background='rgba(255,255,255,0.05)'; e.target.style.borderColor='rgba(255,255,255,0.12)'; e.target.style.color='#fff'; }}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display:'flex', gap:9 }}>
                <input
                  style={{ flex:1, background:'rgba(255,255,255,0.05)', border:'1.5px solid rgba(255,255,255,0.1)', borderRadius:12, padding:'12px 15px', fontSize:14, color:'#fff', outline:'none' }}
                  placeholder={currentQ.placeholder} value={textVal}
                  onChange={e => setTextVal(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && textVal.trim() && answer(textVal.trim())}
                  onFocus={e => e.target.style.borderColor='#22D3EE'}
                  onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.1)'}
                />
                <button onClick={() => textVal.trim() && answer(textVal.trim())}
                  style={{ background:'linear-gradient(135deg,#22D3EE,#22A99D)', border:'none', borderRadius:12, padding:'12px 18px', color:'#fff', fontSize:14, cursor:'pointer', fontWeight:700 }}>
                  Envoyer
                </button>
              </div>
            )}
          </div>
        )}

        {phase === 'done' && (
          <div style={{ padding:'18px 26px', borderTop:'1px solid rgba(255,255,255,0.055)', display:'flex', justifyContent:'center' }}>
            <Btn size="lg" onClick={() => navigate('/home')}>Découvrir les logements</Btn>
          </div>
        )}
      </div>
    </div>
  );
}
