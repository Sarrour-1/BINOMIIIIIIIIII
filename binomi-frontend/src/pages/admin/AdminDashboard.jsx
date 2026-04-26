import React, { useState, useEffect, useRef } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Badge, Spinner } from '../../components/common/UI';
import { adminAPI, userAPI, colocAPI } from '../../services/api';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const resolveImg = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  // Strip any accidental leading slashes or path segments
  const filename = url.replace(/^.*[\\/]/, '');
  return `${BASE_URL}/uploads/${filename}`;
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  if (h < 24) return `Il y a ${h}h`;
  if (d < 30) return `Il y a ${d}j`;
  return new Date(dateStr).toLocaleDateString('fr-FR');
}

const VILLES = ['Tunis', 'Sfax', 'Sousse', 'Monastir', 'Ariana', 'Ben Arous', 'La Marsa', 'Hammamet', 'Kairouan', 'Djerba'];

/* ─────────────────────────────────────────
   STAT CARD
───────────────────────────────────────── */
function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className="hover-lift" style={{
      background: 'rgba(59,130,246,0.06)',
      border: '1px solid rgba(96,165,250,0.14)',
      borderRadius: 16,
      padding: '18px 20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 11,
          background: `${color}22`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {icon}
        </div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, opacity: .7 }} />
      </div>
      <div style={{
        fontSize: 28, fontWeight: 900, color,
        letterSpacing: '-1px', lineHeight: 1,
        fontFamily: "'Playfair Display', serif"
      }}>
        {value}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.50)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   MODAL WRAPPER
───────────────────────────────────────── */
function Modal({ open, onClose, title, children, width }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'rgba(7,22,48,0.97)', border: '1px solid rgba(96,165,250,0.22)',
        borderRadius: 22, padding: 28, width: width || 540,
        maxHeight: '88vh', overflowY: 'auto',
        boxShadow: '0 24px 80px rgba(2,8,20,0.80)',
        backdropFilter: 'blur(24px)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, fontFamily: "'Playfair Display',serif", color: '#fff' }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'rgba(96,165,250,0.14)', border: 'none', borderRadius: 8,
            padding: '5px 12px', color: 'rgba(147,197,253,0.55)', cursor: 'pointer', fontSize: 12
          }}>✕ Fermer</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   FORM HELPERS
───────────────────────────────────────── */
const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: 10,
  border: '1px solid rgba(96,165,250,0.22)', background: 'rgba(59,130,246,0.08)',
  color: '#EFF6FF', outline: 'none', fontSize: 13, fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: 11, color: '#60A5FA', marginBottom: 5, display: 'block',
  fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px'
};

const fieldStyle = { marginBottom: 14 };

function FInput({ label, textarea, ...props }) {
  return (
    <div style={fieldStyle}>
      <label style={labelStyle}>{label}</label>
      {textarea
        ? <textarea {...props} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
        : <input {...props} style={inputStyle} />}
    </div>
  );
}

function FSelect({ label, value, onChange, options }) {
  return (
    <div style={fieldStyle}>
      <label style={labelStyle}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ ...inputStyle, background: 'rgba(7,22,48,0.90)', color: '#E5E7EB' }}>
        <option value="">Choisir...</option>
        {options.map((o, i) => <option key={i} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    </div>
  );
}

function Row2({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>{children}</div>;
}

function SubmitBtn({ children, loading, onClick, color }) {
  const bg = color === 'green'
    ? 'linear-gradient(135deg,#10B981,#059669)'
    : color === 'red'
      ? 'linear-gradient(135deg,#EF4444,#DC2626)'
      : 'linear-gradient(135deg,#2EC4B6,#22A99D)';

  return (
    <button onClick={onClick} disabled={loading} style={{
      width: '100%', padding: 13,
      background: loading ? 'rgba(34,211,238,0.4)' : bg,
      border: 'none', borderRadius: 11, color: '#fff',
      fontSize: 14, fontWeight: 700,
      cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8,
    }}>
      {loading ? 'Chargement...' : children}
    </button>
  );
}

function CancelBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', padding: 11,
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(96,165,250,0.18)', borderRadius: 11,
      color: 'rgba(147,197,253,0.55)', fontSize: 13, cursor: 'pointer', marginTop: 8,
    }}>
      Annuler
    </button>
  );
}

/* ─────────────────────────────────────────
   ADD USER MODAL
───────────────────────────────────────── */
function AddUserModal({ open, onClose, onAdded }) {
  const empty = { firstName: '', lastName: '', email: '', phone: '', cin: '', ville: '', password: '', confirm: '', role: '', genre: '' };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError('Prénom, nom, email et mot de passe sont obligatoires.');
      return;
    }
    if (form.password !== form.confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    if (form.password.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères.'); return; }

    try {
      setLoading(true);
      const { data } = await adminAPI.createUser({
        firstName: form.firstName, lastName: form.lastName, email: form.email,
        phone: form.phone, cin: form.cin, ville: form.ville,
        password: form.password, role: form.role, genre: form.genre,
      });
      onAdded(data);
      setForm(empty);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la création de l'utilisateur.");
    } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un utilisateur">
      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 14px', color: '#EF4444', fontSize: 12, marginBottom: 16 }}>{error}</div>}
      <Row2>
        <FInput label="Prénom *" value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="Mohamed" />
        <FInput label="Nom *" value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Ben Ali" />
      </Row2>
      <FInput label="Email *" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="m.benali@email.com" />
      <Row2>
        <FInput label="Téléphone" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+216 XX XXX XXX" />
        <FInput label="CIN" value={form.cin} onChange={e => set('cin', e.target.value)} placeholder="12345678" />
      </Row2>
      <FSelect label="Ville" value={form.ville} onChange={v => set('ville', v)} options={VILLES} />
      <Row2>
        <FSelect label="Rôle" value={form.role} onChange={v => set('role', v)} options={[{ value: 'STUDENT', label: 'Étudiant' }, { value: 'WORKER', label: 'Travailleur' }]} />
        <FSelect label="Genre" value={form.genre} onChange={v => set('genre', v)} options={[{ value: 'HOMME', label: 'Homme' }, { value: 'FEMME', label: 'Femme' }]} />
      </Row2>
      <Row2>
        <FInput label="Mot de passe *" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" />
        <FInput label="Confirmer *" type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} placeholder="••••••••" />
      </Row2>
      <SubmitBtn loading={loading} onClick={handleSubmit}>Ajouter l'utilisateur</SubmitBtn>
      <CancelBtn onClick={onClose} />
    </Modal>
  );
}

/* ─────────────────────────────────────────
   ADD ADMIN MODAL
───────────────────────────────────────── */
function AddAdminModal({ open, onClose, onAdded }) {
  const empty = { firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError('Prénom, nom, email et mot de passe sont obligatoires.');
      return;
    }
    if (form.password !== form.confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    if (form.password.length < 8) { setError('Le mot de passe admin doit contenir au moins 8 caractères.'); return; }

    try {
      setLoading(true);
      const { data } = await adminAPI.createUser({
        firstName: form.firstName, lastName: form.lastName, email: form.email,
        phone: form.phone, password: form.password, role: 'ADMIN',
      });
      onAdded(data);
      setForm(empty);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la création de l'admin.");
    } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un administrateur">
      <div style={{ background: 'rgba(124,111,205,0.1)', border: '1px solid rgba(124,111,205,0.3)', borderRadius: 10, padding: '10px 14px', color: '#A78BFA', fontSize: 12, marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
        Ce compte aura un accès complet à l'administration de la plateforme.
      </div>
      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 14px', color: '#EF4444', fontSize: 12, marginBottom: 16 }}>{error}</div>}
      <Row2>
        <FInput label="Prénom *" value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="Administrateur" />
        <FInput label="Nom *" value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Système" />
      </Row2>
      <FInput label="Email *" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="admin@binomi.tn" />
      <FInput label="Téléphone" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+216 XX XXX XXX" />
      <Row2>
        <FInput label="Mot de passe *" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min. 8 caractères" />
        <FInput label="Confirmer *" type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} placeholder="••••••••" />
      </Row2>
      <SubmitBtn loading={loading} onClick={handleSubmit}>Créer l'administrateur</SubmitBtn>
      <CancelBtn onClick={onClose} />
    </Modal>
  );
}

/* ─────────────────────────────────────────
   EDIT USER MODAL
───────────────────────────────────────── */
function EditUserModal({ open, user, onClose, onUpdated }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', cin: '', ville: '', role: '', genre: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName:  user.lastName  || '',
        phone:     user.phone     || '',
        cin:       user.cin       || '',
        ville:     user.ville     || '',
        role:      user.role      || '',
        genre:     user.genre     || '',
      });
      setError('');
    }
  }, [user]);

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName || !form.lastName) {
      setError('Prénom et nom sont obligatoires.');
      return;
    }
    try {
      setLoading(true);
      const { data } = await adminAPI.updateUser(user.id || user._id, form);
      onUpdated(data);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la mise à jour.");
    } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Modifier : ${user?.firstName || ''} ${user?.lastName || ''}`}>
      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 14px', color: '#EF4444', fontSize: 12, marginBottom: 16 }}>{error}</div>}
      <Row2>
        <FInput label="Prénom *" value={form.firstName} onChange={e => set('firstName', e.target.value)} />
        <FInput label="Nom *" value={form.lastName} onChange={e => set('lastName', e.target.value)} />
      </Row2>
      <FInput label="Téléphone" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+216 XX XXX XXX" />
      <FInput label="CIN" value={form.cin} onChange={e => set('cin', e.target.value)} placeholder="12345678" />
      <FSelect label="Ville" value={form.ville} onChange={v => set('ville', v)} options={VILLES} />
      <Row2>
        <FSelect label="Rôle" value={form.role} onChange={v => set('role', v)} options={[{ value: 'STUDENT', label: 'Étudiant' }, { value: 'WORKER', label: 'Travailleur' }, { value: 'ADMIN', label: 'Administrateur' }]} />
        <FSelect label="Genre" value={form.genre} onChange={v => set('genre', v)} options={[{ value: 'HOMME', label: 'Homme' }, { value: 'FEMME', label: 'Femme' }]} />
      </Row2>
      <SubmitBtn loading={loading} onClick={handleSubmit}>Enregistrer les modifications</SubmitBtn>
      <CancelBtn onClick={onClose} />
    </Modal>
  );
}

/* ─────────────────────────────────────────
   EDIT POST MODAL (ADMIN)
───────────────────────────────────────── */
function EditPostModal({ open, post, onClose, onUpdated }) {
  const empty = { titre: '', description: '', ville: '', loyer: '', superficie: '', capacite: '', typeChambre: 'Chambre', departement: '', emplacement: '' };
  const [form, setForm] = useState(empty);
  const [accessCode, setAccessCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [codeSaving, setCodeSaving] = useState(false);
  const [error, setError] = useState('');
  const [codeSuccess, setCodeSuccess] = useState(false);
  const fileRef = useRef(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (post) {
      setForm({
        titre:       post.titre || '',
        description: post.description || '',
        ville:       post.ville || '',
        loyer:       post.loyer || '',
        superficie:  post.superficie || '',
        capacite:    post.capacite || '',
        typeChambre: post.typeOccupant || post.typeChambre || 'Chambre',
        departement: post.departement || '',
        emplacement: post.emplacement || '',
      });
      setAccessCode(post.accessCode || '');
      setPreview(resolveImg(post.imageUrl));
      setImage(null);
      setError('');
      setCodeError('');
      setCodeSuccess(false);
    }
  }, [post]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSaveCode = async () => {
    const trimmed = accessCode.trim().toUpperCase();
    if (!trimmed) { setCodeError('Le code est requis.'); return; }
    if (trimmed.length !== 6) { setCodeError('Le code doit contenir exactement 6 caractères.'); return; }
    setCodeSaving(true);
    setCodeError('');
    try {
      await colocAPI.setAccessCode(post.id, trimmed);
      setCodeSuccess(true);
      setTimeout(() => setCodeSuccess(false), 3000);
      onUpdated({ ...post, accessCode: trimmed });
    } catch (e) {
      setCodeError(e.response?.data?.message || 'Erreur');
    } finally { setCodeSaving(false); }
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.titre || !form.ville || !form.loyer) {
      setError('Titre, ville et loyer sont obligatoires.');
      return;
    }
    try {
      setLoading(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== '') fd.append(k, v); });
      if (image) fd.append('image', image);
      const { data } = await colocAPI.update(post.id, fd);
      onUpdated(data);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la mise à jour.');
    } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Modifier l'annonce`} width={600}>
      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 14px', color: '#EF4444', fontSize: 12, marginBottom: 16 }}>{error}</div>}
      <FInput label="Titre *" value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Studio Lac 1" />
      <FInput label="Description" textarea value={form.description} onChange={e => set('description', e.target.value)} />
      <Row2>
        <FSelect label="Ville *" value={form.ville} onChange={v => set('ville', v)} options={VILLES} />
        <FInput label="Loyer (DT) *" type="number" value={form.loyer} onChange={e => set('loyer', e.target.value)} />
      </Row2>
      <Row2>
        <FInput label="Superficie (m²)" type="number" value={form.superficie} onChange={e => set('superficie', e.target.value)} />
        <FInput label="Capacité" type="number" value={form.capacite} onChange={e => set('capacite', e.target.value)} />
      </Row2>
      <Row2>
        <FInput label="Département" value={form.departement} onChange={e => set('departement', e.target.value)} />
        <FInput label="Emplacement" value={form.emplacement} onChange={e => set('emplacement', e.target.value)} />
      </Row2>
      <FSelect label="Type" value={form.typeChambre} onChange={v => set('typeChambre', v)} options={['Chambre', 'Studio', 'Appartement']} />

      {/* Access Code Section */}
      <div style={{ background: 'rgba(129,140,248,0.06)', border: '1px solid rgba(129,140,248,0.22)', borderRadius: 12, padding: '14px 16px', marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#818CF8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>🔑 Code d'accès à l'espace privé</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <input
              value={accessCode}
              onChange={e => { setAccessCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); setCodeError(''); setCodeSuccess(false); }}
              placeholder="6 caractères (ex: AB12CD)"
              maxLength={6}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 16, fontWeight: 800, letterSpacing: '0.18em', textAlign: 'center', borderColor: codeError ? '#EF4444' : codeSuccess ? '#10B981' : 'rgba(129,140,248,0.35)' }}
            />
            {codeError && <div style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>⚠ {codeError}</div>}
            {codeSuccess && <div style={{ fontSize: 11, color: '#10B981', marginTop: 4 }}>✓ Code enregistré</div>}
            <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.45)', marginTop: 4 }}>
              {accessCode.length}/6 caractères · lettres et chiffres uniquement
            </div>
          </div>
          <button onClick={handleSaveCode} disabled={codeSaving} style={{ padding: '10px 14px', background: codeSuccess ? 'rgba(16,185,129,0.15)' : 'rgba(129,140,248,0.15)', border: `1px solid ${codeSuccess ? 'rgba(16,185,129,0.35)' : 'rgba(129,140,248,0.35)'}`, borderRadius: 10, color: codeSuccess ? '#10B981' : '#818CF8', fontSize: 12, fontWeight: 700, cursor: codeSaving ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', marginTop: 0 }}>
            {codeSaving ? '...' : codeSuccess ? '✓ Enregistré' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      {/* Image Section */}
      <div style={fieldStyle}>
        <label style={labelStyle}>Photo du logement</label>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
        {preview
          ? <div style={{ position: 'relative', marginBottom: 8 }}>
              <img src={preview} alt="preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 10, border: '1px solid rgba(96,165,250,0.2)' }} />
              <button onClick={() => fileRef.current.click()} style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, padding: '5px 10px', color: '#fff', fontSize: 11, cursor: 'pointer' }}>Changer</button>
            </div>
          : <button onClick={() => fileRef.current.click()} style={{ width: '100%', padding: '11px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.2)', background: 'rgba(15,23,42,0.5)', color: 'rgba(147,197,253,0.55)', cursor: 'pointer', fontSize: 13 }}>📁 Choisir une image</button>
        }
      </div>

      <SubmitBtn loading={loading} onClick={handleSubmit}>Enregistrer les modifications</SubmitBtn>
      <CancelBtn onClick={onClose} />
    </Modal>
  );
}

/* ─────────────────────────────────────────
   ADD POST MODAL
───────────────────────────────────────── */
function AddPostModal({ open, onClose, onAdded }) {
  const empty = { titre: '', description: '', ville: '', loyer: '', superficie: '', capacite: '', image: null };
  const [form, setForm] = useState(empty);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) { set('image', file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.titre || !form.ville || !form.loyer) {
      setError('Titre, ville et loyer sont obligatoires.');
      return;
    }
    try {
      setLoading(true);
      const fd = new FormData();
      Object.keys(form).forEach(k => { if (form[k] !== null && form[k] !== '') fd.append(k, form[k]); });
      const { data: created } = await adminAPI.createPost(fd);
      onAdded(created);
      setForm(empty);
      setPreview(null);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la publication.');
    } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Publier une annonce">
      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 14px', color: '#EF4444', fontSize: 12, marginBottom: 16 }}>{error}</div>}
      <FInput label="Titre *" value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Studio Lac 1" />
      <FInput label="Description" textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Description du logement..." />
      <FSelect label="Ville *" value={form.ville} onChange={v => set('ville', v)} options={VILLES} />
      <Row2>
        <FInput label="Loyer (DT) *" type="number" value={form.loyer} onChange={e => set('loyer', e.target.value)} placeholder="450" />
        <FInput label="Superficie (m²)" type="number" value={form.superficie} onChange={e => set('superficie', e.target.value)} placeholder="45" />
      </Row2>
      <FSelect label="Capacité" value={form.capacite} onChange={v => set('capacite', v)} options={['1', '2', '3', '4']} />
      <div style={fieldStyle}>
        <label style={labelStyle}>Photo du logement</label>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
        <button onClick={() => fileRef.current.click()} style={{
          width: '100%', padding: '11px', borderRadius: 10,
          border: '1px dashed rgba(255,255,255,0.2)',
          background: 'rgba(15,23,42,0.5)', color: 'rgba(147,197,253,0.55)', cursor: 'pointer', fontSize: 13,
        }}>
          📁 Choisir une image
        </button>
        {preview && <img src={preview} alt="preview" style={{ marginTop: 10, width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10 }} />}
      </div>
      <SubmitBtn loading={loading} onClick={handleSubmit}>Publier l'annonce</SubmitBtn>
      <CancelBtn onClick={onClose} />
    </Modal>
  );
}

/* ─────────────────────────────────────────
   POST REVIEW MODAL
───────────────────────────────────────── */
function PostReviewModal({ post, open, onClose, onValidate, onReject }) {
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setRejectReason('');
    setShowRejectInput(false);
  }, [post?.id]);

  if (!open || !post) return null;

  const handleValidate = async () => {
    setLoading(true);
    await onValidate(post.id);
    setLoading(false);
    onClose();
  };

  const handleRejectClick = async () => {
    if (!showRejectInput) { setShowRejectInput(true); return; }
    setLoading(true);
    await onReject(post.id, rejectReason);
    setLoading(false);
    onClose();
  };

  const statusMeta = {
    PENDING: { label: 'En attente', color: '#F59E0B' },
    APPROVED: { label: 'Approuvée', color: '#10B981' },
    REJECTED: { label: 'Rejetée', color: '#EF4444' },
  };
  const meta = statusMeta[post.status] || statusMeta.PENDING;

  const detailItems = [
    ['Titre', post.titre],
    ['Ville', post.ville],
    ['Loyer', `${post.loyer} DT/mois`],
    ['Superficie', post.superficie ? `${post.superficie} m²` : '—'],
    ['Capacité', post.capacite ? `${post.capacite} pers.` : '—'],
    ['Publié le', post.createdAt ? new Date(post.createdAt).toLocaleDateString('fr-FR') : '—'],
  ];

  return (
    <Modal open={open} onClose={onClose} title="Détails de l'annonce" width={580}>
      {post.imageUrl ? (
        <img src={resolveImg(post.imageUrl)} alt={post.titre} style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }} />
      ) : (
        <div style={{ width: '100%', height: 110, background: 'rgba(255,255,255,0.04)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, color: '#4B5563', fontSize: 13, gap: 8 }}>
          Aucune photo fournie
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: `${meta.color}22`, color: meta.color, border: `1px solid ${meta.color}44` }}>
          {meta.label}
        </div>
        {post.rejectionReason && <div style={{ fontSize: 11, color: '#EF4444', fontStyle: 'italic' }}>Motif : {post.rejectionReason}</div>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        {detailItems.map(([label, val]) => (
          <div key={label} style={{ background: 'rgba(59,130,246,0.06)', borderRadius: 10, padding: '10px 14px' }}>
            <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.50)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{val}</div>
          </div>
        ))}
      </div>

      {post.description && (
        <div style={{ background: 'rgba(59,130,246,0.06)', borderRadius: 10, padding: '12px 14px', marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.50)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>Description</div>
          <div style={{ fontSize: 13, color: '#D1D5DB', lineHeight: 1.65 }}>{post.description}</div>
        </div>
      )}

      {post.proprietaire && (
        <div style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(46,196,182,0.15)', borderRadius: 10, padding: '12px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>
            {(post.proprietaire.firstName?.[0] || '?').toUpperCase()}{(post.proprietaire.lastName?.[0] || '').toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{post.proprietaire.firstName} {post.proprietaire.lastName}</div>
            <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.55)' }}>{post.proprietaire.email}</div>
            {post.proprietaire.phone && <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.55)' }}>{post.proprietaire.phone}</div>}
          </div>
        </div>
      )}

      {post.status === 'PENDING' && (
        <>
          {showRejectInput && (
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Motif du rejet (optionnel)</label>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} placeholder="Ex: photos insuffisantes..." style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
            <button onClick={handleValidate} disabled={loading} style={{ padding: 13, background: loading ? 'rgba(16,185,129,0.4)' : 'linear-gradient(135deg,#10B981,#059669)', border: 'none', borderRadius: 11, color: '#fff', fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
              Valider
            </button>
            <button onClick={handleRejectClick} disabled={loading} style={{
              padding: 13,
              background: showRejectInput ? (loading ? 'rgba(239,68,68,0.4)' : 'linear-gradient(135deg,#EF4444,#DC2626)') : 'rgba(239,68,68,0.1)',
              border: showRejectInput ? 'none' : '1px solid rgba(239,68,68,0.3)',
              borderRadius: 11, color: showRejectInput ? '#fff' : '#EF4444',
              fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              {showRejectInput ? 'Confirmer le rejet' : 'Rejeter'}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ─────────────────────────────────────────
   SUB-TABS, USER ROW, SEARCH BAR, ADD BTN, TABLE HEADER, PENDING BADGE
───────────────────────────────────────── */
function SubTabs({ active, onChange, counts }) {
  const tabs = [
    { key: 'users', label: `Utilisateurs (${counts.users})`, color: '#22D3EE' },
    { key: 'admins', label: `Administrateurs (${counts.admins})`, color: '#7C6FCD' },
  ];
  return (
    <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
      {tabs.map(t => (
        <div key={t.key} onClick={() => onChange(t.key)} style={{
          padding: '7px 18px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
          fontWeight: active === t.key ? 700 : 500,
          background: active === t.key ? `${t.color}18` : 'transparent',
          color: active === t.key ? t.color : 'rgba(147,197,253,0.50)',
          border: `1px solid ${active === t.key ? `${t.color}40` : 'transparent'}`,
          transition: 'all .15s',
        }}>
          {t.label}
        </div>
      ))}
    </div>
  );
}

function UserRow({ u, columns, onToggle, onDelete, onEdit, isAdmin }) {
  const initials = `${(u.firstName?.[0] || '').toUpperCase()}${(u.lastName?.[0] || '').toUpperCase()}`;
  const avatarColor = isAdmin ? 'linear-gradient(135deg,#7C6FCD,#5B50B8)' : 'linear-gradient(135deg,#2EC4B6,#22A99D)';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: columns, padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0, color: '#fff' }}>
          {initials}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{u.firstName} {u.lastName}</div>
          <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.50)' }}>{isAdmin ? 'Admin' : `CIN: ${u.cin || '—'}`}</div>
        </div>
      </div>
      <div style={{ fontSize: 13, color: 'rgba(147,197,253,0.55)' }}>{u.email}</div>
      {!isAdmin && <div style={{ fontSize: 13, color: 'rgba(147,197,253,0.55)' }}>{u.ville || '—'}</div>}
      {!isAdmin && <div><Badge label={u.role === 'STUDENT' ? 'Étudiant' : 'Travailleur'} color={u.role === 'STUDENT' ? '#22D3EE' : '#F59E0B'} /></div>}
      {isAdmin && <div><Badge label="Administrateur" color="#7C6FCD" /></div>}
      <div><Badge label={u.active !== false ? 'Actif' : 'Inactif'} color={u.active !== false ? '#10B981' : '#EF4444'} /></div>
      <div style={{ display: 'flex', gap: 5 }}>
        <button onClick={() => onEdit(u)} style={{
          background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)',
          borderRadius: 8, padding: '5px 8px', fontSize: 11, color: '#60A5FA', cursor: 'pointer', fontWeight: 600,
        }} title="Modifier">✏️</button>
        <button onClick={() => onToggle(u.id || u._id)} style={{
          background: u.active !== false ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
          border: `1px solid ${u.active !== false ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
          borderRadius: 8, padding: '5px 8px', fontSize: 10,
          color: u.active !== false ? '#EF4444' : '#10B981',
          cursor: 'pointer', fontWeight: 600,
        }}>
          {u.active !== false ? 'Désact.' : 'Activer'}
        </button>
        <button onClick={() => onDelete(u.id || u._id)} style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 8, padding: '5px 8px', fontSize: 11, color: '#EF4444', cursor: 'pointer',
        }} title="Supprimer">
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6" /><path d="M14 11v6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ position: 'relative', width: 300 }}>
      <svg style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'rgba(147,197,253,0.50)' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '11px 14px 11px 38px', fontSize: 13, color: '#fff', outline: 'none', boxSizing: 'border-box' }} />
    </div>
  );
}

function AddBtn({ onClick, color, children }) {
  const c = color || '#22D3EE';
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 8,
      background: `${c}1E`, border: `1px solid ${c}4D`,
      borderRadius: 11, padding: '10px 18px', color: c,
      cursor: 'pointer', fontSize: 13, fontWeight: 700,
    }}>
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
      </svg>
      {children}
    </button>
  );
}

function TableHeader({ columns, labels, accentColor }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: columns,
      padding: '12px 20px',
      background: accentColor ? `${accentColor}0F` : 'rgba(255,255,255,0.04)',
      borderBottom: `1px solid ${accentColor ? `${accentColor}1E` : 'rgba(96,165,250,0.14)'}`,
    }}>
      {labels.map(h => (
        <div key={h} style={{ fontSize: 10, fontWeight: 700, color: accentColor || 'rgba(147,197,253,0.50)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</div>
      ))}
    </div>
  );
}

function PendingBadge({ count }) {
  if (!count) return null;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: 18, height: 18, borderRadius: 9,
      background: '#EF4444', color: '#fff',
      fontSize: 10, fontWeight: 800, marginLeft: 6, padding: '0 5px',
      animation: 'pulse 2s infinite',
    }}>
      {count}
    </span>
  );
}

/* ─────────────────────────────────────────
   MAIN DASHBOARD - CORRIGÉ
───────────────────────────────────────── */
export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [pendingPosts, setPendingPosts] = useState([]);
  const [tab, setTab] = useState('overview');
  const [userSubTab, setUserSubTab] = useState('users');
  const [loading, setLoading] = useState(true);

  const [uSearch, setUS] = useState('');
  const [pSearch, setPS] = useState('');
  const [rSearch, setRS] = useState('');

  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingPost, setEditingPost] = useState(null);

  /* ====================== FETCH DATA ====================== */
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [usersRes, postsRes, pendingRes] = await Promise.all([
          userAPI.getAll().catch(() => ({ data: [] })),
          adminAPI.getPosts().catch(() => ({ data: [] })),
          adminAPI.getPendingPosts().catch(() => ({ data: [] })),
        ]);
        setUsers(usersRes.data || []);
        setPosts(postsRes.data || []);
        setPendingPosts(pendingRes.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement :", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  /* ====================== ACTIONS ====================== */
  const toggleUser = async (id) => {
    try {
      await userAPI.toggleActive(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u));
    } catch (error) {
      console.error("Error toggling user:", error);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur définitivement ?')) return;
    try {
      await userAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleUserAdded = (newUser) => setUsers(prev => [...prev, newUser]);
  const handleAdminAdded = (newAdmin) => setUsers(prev => [...prev, { ...newAdmin, role: 'ADMIN' }]);
  const handleUserUpdated = (updated) => setUsers(prev => prev.map(u => (u.id || u._id) === (updated.id || updated._id) ? { ...u, ...updated } : u));

  const togglePost = async (id) => {
    try {
      await adminAPI.togglePost(id);
      setPosts(prev => prev.map(p => p.id === id ? { ...p, visible: !p.visible } : p));
    } catch (error) {
      console.error("Error toggling post:", error);
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm('Supprimer cette annonce définitivement ?')) return;
    try {
      await adminAPI.deletePost(id);
      setPosts(prev => prev.filter(p => p.id !== id));
      setPendingPosts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const handlePostAdded = (newPost) => {
    setPosts(prev => [...prev, newPost]);
    if (newPost.status === 'PENDING') setPendingPosts(prev => [...prev, newPost]);
  };

  const handlePostUpdated = (updated) => {
    setPosts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
    setPendingPosts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  };

  const handleValidatePost = async (id) => {
    try {
      await adminAPI.approvePost(id);
      setPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'APPROVED', visible: true } : p));
      setPendingPosts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Error validating post:", error);
    }
  };

  const handleRejectPost = async (id, reason) => {
    try {
      await adminAPI.rejectPost(id, reason);
      setPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'REJECTED', visible: false, rejectionReason: reason } : p));
      setPendingPosts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Error rejecting post:", error);
    }
  };

  /* ====================== FILTERS ====================== */
  // Utilisation de l'ID MongoDB (_id) et gestion des cas où l'ID pourrait être 'id' ou '_id'
  const normalUsers = users.filter(u => u.role !== 'ADMIN' && u.role !== 'admin');
  const adminUsers = users.filter(u => u.role === 'ADMIN' || u.role === 'admin');

  const fNormal = normalUsers.filter(u =>
    `${u.firstName || ''} ${u.lastName || ''} ${u.email || ''}`.toLowerCase().includes(uSearch.toLowerCase())
  );

  const fAdmins = adminUsers.filter(u =>
    `${u.firstName || ''} ${u.lastName || ''} ${u.email || ''}`.toLowerCase().includes(uSearch.toLowerCase())
  );

  const fPosts = posts.filter(p =>
    `${p.titre || ''} ${p.ville || ''} ${p.description || ''}`.toLowerCase().includes(pSearch.toLowerCase())
  );

  const fReview = pendingPosts.filter(p =>
    `${p.titre || ''} ${p.ville || ''} ${p.description || ''}`.toLowerCase().includes(rSearch.toLowerCase())
  );

  /* ====================== DERIVED STATS ====================== */
  const approvedCount = posts.filter(p => p.status === 'APPROVED').length;

  const cityCount = {};
  normalUsers.forEach(u => { if (u.ville) cityCount[u.ville] = (cityCount[u.ville] || 0) + 1; });
  const cityData = Object.entries(cityCount)
    .map(([ville, count]) => ({ ville, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxCity = cityData.length > 0 ? Math.max(...cityData.map(c => c.count)) : 1;

  const recentActivity = [
    ...users.map(u => ({
      type: 'user',
      text: `Nouvel utilisateur : ${u.firstName || ''} ${u.lastName || ''}`.trim(),
      ts: new Date(u.createdAt || 0).getTime(),
    })),
    ...posts.map(p => ({
      type: 'post',
      text: `Annonce publiée à ${p.ville || '—'} : "${p.titre}"`,
      ts: new Date(p.createdAt || 0).getTime(),
    })),
  ].sort((a, b) => b.ts - a.ts).slice(0, 5);

  const TABS = [
    { key: 'overview', label: "Vue d'ensemble" },
    { key: 'users', label: `Comptes (${users.length})` },
    { key: 'posts', label: `Annonces (${posts.length})` },
    { key: 'review', label: 'À valider', badge: pendingPosts.length },
  ];

  // Fonction utilitaire pour obtenir l'ID d'un user (supporte id et _id)
  const getUserId = (user) => user._id || user.id;

  /* ====================== RENDER ====================== */
  if (loading) {
    return (
      <AppLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <Spinner size={44} />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
        .hover-lift { transition: transform .2s, box-shadow .2s; }
        .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
        .animate-fadeUp { animation: fadeUp .3s ease; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .post-card:hover { border-color: rgba(245,158,11,0.5) !important; }
      `}</style>

      <Topbar title="Administration BINOMI" subtitle="Tableau de bord · Gestion de la plateforme" />

      <div style={{ padding: '24px 30px' }}>
        {/* Main Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 14, padding: 4, width: 'fit-content' }}>
          {TABS.map(t => (
            <div key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '9px 20px', borderRadius: 10, cursor: 'pointer', fontSize: 13,
              fontWeight: tab === t.key ? 700 : 500,
              background: tab === t.key ? 'rgba(34,211,238,0.12)' : 'transparent',
              color: tab === t.key ? '#22D3EE' : 'rgba(147,197,253,0.55)',
              border: `1px solid ${tab === t.key ? 'rgba(34,211,238,0.25)' : 'transparent'}`,
              transition: 'all .2s', display: 'flex', alignItems: 'center',
            }}>
              {t.label}
              {t.badge > 0 && <PendingBadge count={t.badge} />}
            </div>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }} className="animate-fadeUp">
              <StatCard label="Utilisateurs" value={normalUsers.length} sub="étudiants & travailleurs" color="#2EC4B6"
                icon={<svg width="18" height="18" fill="none" stroke="#2EC4B6" strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /></svg>} />
              <StatCard label="Administrateurs" value={adminUsers.length} sub="accès complet" color="#7C6FCD"
                icon={<svg width="18" height="18" fill="none" stroke="#7C6FCD" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>} />
              <StatCard label="Annonces approuvées" value={approvedCount} sub="logements publiés" color="#10B981"
                icon={<svg width="18" height="18" fill="none" stroke="#10B981" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 12L12 3l9 9" /><path d="M9 21V12h6v9" /></svg>} />
              <StatCard label="En attente" value={pendingPosts.length} sub="annonces à vérifier" color="#F59E0B"
                icon={<svg width="18" height="18" fill="none" stroke="#F59E0B" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" /></svg>} />
            </div>

            {pendingPosts.length > 0 && (
              <div onClick={() => setTab('review')} style={{
                background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
                borderRadius: 14, padding: '14px 20px', marginBottom: 20,
                display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer',
              }} className="animate-fadeUp">
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="18" height="18" fill="none" stroke="#F59E0B" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" />
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#F59E0B' }}>
                    {pendingPosts.length} annonce{pendingPosts.length > 1 ? 's' : ''} en attente de validation
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(147,197,253,0.55)', marginTop: 2 }}>Cliquez pour les examiner</div>
                </div>
                <svg width="16" height="16" fill="none" stroke="#F59E0B" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 16, padding: '20px' }}>
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 16, fontFamily: "'Playfair Display',serif" }}>
                  Utilisateurs par ville
                </div>
                {cityData.map((c, i) => (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{c.ville}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#22D3EE' }}>{c.count}</span>
                    </div>
                    <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(c.count / maxCity) * 100}%`, background: 'linear-gradient(90deg,#2EC4B6,#22A99D)', borderRadius: 6 }} />
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 16, padding: '20px' }}>
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 16, fontFamily: "'Playfair Display',serif" }}>
                  Activité récente
                </div>
                {recentActivity.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'rgba(147,197,253,0.40)', textAlign: 'center', padding: '20px 0' }}>Aucune activité récente</div>
                ) : recentActivity.map((a, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: a.type === 'user' ? 'rgba(34,211,238,0.10)' : 'rgba(245,158,11,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="15" height="15" fill="none" stroke={a.type === 'user' ? '#2EC4B6' : '#F59E0B'} strokeWidth="2" viewBox="0 0 24 24">
                        {a.type === 'user' ? <><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></> : <><path d="M3 12L12 3l9 9" /><path d="M9 21V12h6v9" /></>}
                      </svg>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{a.text}</div>
                      <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.50)', marginTop: 2 }}>{timeAgo(new Date(a.ts).toISOString())}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* COMPTES TAB */}
        {tab === 'users' && (
          <div className="animate-fadeUp">
            <SubTabs 
              active={userSubTab} 
              onChange={k => { setUserSubTab(k); setUS(''); }} 
              counts={{ users: normalUsers.length, admins: adminUsers.length }} 
            />

            {/* Utilisateurs normaux */}
            {userSubTab === 'users' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <SearchBar value={uSearch} onChange={setUS} placeholder="Rechercher par nom, email..." />
                  <AddBtn onClick={() => setShowAddUser(true)}>Ajouter utilisateur</AddBtn>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 16, overflow: 'hidden' }}>
                  <TableHeader columns="2fr 2fr 1fr 1fr 1fr 160px" labels={['Utilisateur', 'Email', 'Ville', 'Rôle', 'Statut', 'Actions']} />
                  {fNormal.length > 0 ? (
                    fNormal.map(u => (
                      <UserRow
                        key={getUserId(u)}
                        u={u}
                        columns="2fr 2fr 1fr 1fr 1fr 160px"
                        onToggle={() => toggleUser(getUserId(u))}
                        onDelete={() => deleteUser(getUserId(u))}
                        onEdit={(u) => setEditingUser(u)}
                        isAdmin={false}
                      />
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(147,197,253,0.50)' }}>
                      Aucun utilisateur trouvé
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Administrateurs */}
            {userSubTab === 'admins' && (
              <>
                <div style={{ background: 'rgba(124,111,205,0.08)', border: '1px solid rgba(124,111,205,0.2)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, color: '#A78BFA', fontSize: 12 }}>
                  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                  Les administrateurs ont un accès complet à la plateforme. Gérez ces comptes avec précaution.
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <SearchBar value={uSearch} onChange={setUS} placeholder="Rechercher un administrateur..." />
                  <AddBtn onClick={() => setShowAddAdmin(true)} color="#A78BFA">Ajouter un admin</AddBtn>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(124,111,205,0.15)', borderRadius: 16, overflow: 'hidden' }}>
                  <TableHeader columns="2fr 2fr 1fr 1fr 160px" labels={['Administrateur', 'Email', 'Rôle', 'Statut', 'Actions']} accentColor="#7C6FCD" />
                  {fAdmins.length > 0 ? (
                    fAdmins.map(u => (
                      <UserRow
                        key={getUserId(u)}
                        u={u}
                        columns="2fr 2fr 1fr 1fr 160px"
                        onToggle={() => toggleUser(getUserId(u))}
                        onDelete={() => deleteUser(getUserId(u))}
                        onEdit={(u) => setEditingUser(u)}
                        isAdmin={true}
                      />
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(147,197,253,0.50)' }}>
                      Aucun administrateur trouvé
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* POSTS TAB */}
        {tab === 'posts' && (
          <div className="animate-fadeUp">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <SearchBar value={pSearch} onChange={setPS} placeholder="Rechercher une annonce..." />
              <AddBtn onClick={() => setShowAddPost(true)}>Publier une annonce</AddBtn>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(96,165,250,0.14)', borderRadius: 16, overflow: 'hidden' }}>
              <TableHeader columns="2.5fr 1.5fr 1fr 1fr 1fr 1fr 170px" labels={['Annonce', 'Propriétaire', 'Ville', 'Loyer', 'Statut', 'Visibilité', 'Actions']} />
              {fPosts.map(p => {
                const statusMeta = { PENDING: { label: 'En attente', color: '#F59E0B' }, APPROVED: { label: 'Approuvée', color: '#10B981' }, REJECTED: { label: 'Rejetée', color: '#EF4444' } };
                const sm = statusMeta[p.status] || statusMeta.PENDING;
                return (
                  <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 1fr 1fr 1fr 1fr 170px', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{p.titre}</div>
                      <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.50)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{p.description}</div>
                      {p.accessCode && <span style={{ fontSize: 9, fontWeight: 700, color: '#818CF8', background: 'rgba(129,140,248,0.12)', border: '1px solid rgba(129,140,248,0.25)', borderRadius: 6, padding: '1px 6px', marginTop: 3, display: 'inline-block' }}>🔑 {p.accessCode}</span>}
                    </div>
                    <div style={{ fontSize: 13, color: 'rgba(147,197,253,0.55)' }}>{p.proprietaire?.firstName} {p.proprietaire?.lastName}</div>
                    <div><Badge label={p.ville} color="#2EC4B6" /></div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#F59E0B' }}>{p.loyer} DT</div>
                    <div><span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${sm.color}22`, color: sm.color }}>{sm.label}</span></div>
                    <div><Badge label={p.visible !== false ? 'Visible' : 'Masqué'} color={p.visible !== false ? '#10B981' : '#EF4444'} /></div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <button onClick={() => { setSelectedPost(p); setShowReview(true); }} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(96,165,250,0.18)', borderRadius: 7, padding: '5px 7px', fontSize: 11, color: '#E5E7EB', cursor: 'pointer' }} title="Voir">👁</button>
                      <button onClick={() => setEditingPost(p)} style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 7, padding: '5px 7px', fontSize: 11, color: '#60A5FA', cursor: 'pointer' }} title="Modifier">✏️</button>
                      <button onClick={() => togglePost(p.id)} style={{ background: p.visible !== false ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', border: `1px solid ${p.visible !== false ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`, borderRadius: 7, padding: '5px 7px', fontSize: 10, color: p.visible !== false ? '#EF4444' : '#10B981', cursor: 'pointer', fontWeight: 600 }}>
                        {p.visible !== false ? '🙈' : '👁'}
                      </button>
                      <button onClick={() => deletePost(p.id)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, padding: '5px 7px', fontSize: 11, color: '#EF4444', cursor: 'pointer' }}>
                        <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>
                      </button>
                    </div>
                  </div>
                );
              })}
              {fPosts.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(147,197,253,0.50)' }}>Aucune annonce trouvée</div>}
            </div>
          </div>
        )}

        {/* REVIEW TAB */}
        {tab === 'review' && (
          <div className="animate-fadeUp">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: 13, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="20" height="20" fill="none" stroke="#F59E0B" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" /></svg>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, fontFamily: "'Playfair Display',serif" }}>Annonces à valider</div>
                  <div style={{ fontSize: 12, color: 'rgba(147,197,253,0.50)' }}>{pendingPosts.length} annonce{pendingPosts.length !== 1 ? 's' : ''} en attente · examinez avant publication</div>
                </div>
              </div>
              {pendingPosts.length > 0 && <SearchBar value={rSearch} onChange={setRS} placeholder="Filtrer les annonces..." />}
            </div>

            {pendingPosts.length === 0 && (
              <div style={{ textAlign: 'center', padding: '70px 0', color: 'rgba(147,197,253,0.50)' }}>
                <div style={{ fontSize: 48, marginBottom: 14 }}>✅</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#E5E7EB' }}>Tout est à jour !</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>Aucune annonce en attente de validation pour le moment.</div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 18 }}>
              {fReview.map(post => (
                <div key={post.id} className="post-card hover-lift" style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 18, overflow: 'hidden', transition: 'transform .2s, border-color .2s, box-shadow .2s' }}>
                  {post.imageUrl ? (
                    <img src={resolveImg(post.imageUrl)} alt={post.titre} style={{ width: '100%', height: 165, objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: 110, background: 'linear-gradient(135deg,rgba(245,158,11,0.06),rgba(255,255,255,0.02))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4B5563', gap: 8, fontSize: 12 }}>
                      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                      Aucune photo
                    </div>
                  )}
                  <div style={{ padding: '14px 16px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3, flex: 1, paddingRight: 8 }}>{post.titre}</div>
                      <div style={{ padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: 'rgba(245,158,11,0.15)', color: '#F59E0B', flexShrink: 0 }}>En attente</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, color: 'rgba(147,197,253,0.55)', display: 'flex', alignItems: 'center', gap: 3 }}><svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg> {post.ville}</span>
                      <span style={{ fontSize: 12, color: '#F59E0B', fontWeight: 700 }}>{post.loyer} DT/mois</span>
                      {post.superficie && <span style={{ fontSize: 12, color: 'rgba(147,197,253,0.55)' }}>{post.superficie} m²</span>}
                      {post.capacite && <span style={{ fontSize: 12, color: 'rgba(147,197,253,0.55)' }}>{post.capacite} pers.</span>}
                    </div>
                    {post.description && <div style={{ fontSize: 12, color: 'rgba(147,197,253,0.50)', marginBottom: 12, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.description}</div>}
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14, padding: '8px 10px', background: 'rgba(34,211,238,0.06)', borderRadius: 10, border: '1px solid rgba(46,196,182,0.1)' }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: '#fff' }}>
                        {(post.proprietaire?.firstName?.[0] || '?').toUpperCase()}{(post.proprietaire?.lastName?.[0] || '').toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.proprietaire?.firstName} {post.proprietaire?.lastName}</div>
                        <div style={{ fontSize: 10, color: 'rgba(147,197,253,0.50)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.proprietaire?.email}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 7 }}>
                        <button onClick={() => { setSelectedPost(post); setShowReview(true); }} style={{ padding: '9px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(96,165,250,0.18)', borderRadius: 10, color: '#E5E7EB', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" /></svg>
                          Voir
                        </button>
                        <button onClick={() => setEditingPost(post)} style={{ padding: '9px 12px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 10, color: '#60A5FA', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>✏️</button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                        <button onClick={() => handleValidatePost(post.id)} style={{ padding: '9px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, color: '#10B981', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>Valider</button>
                        <button onClick={() => { setSelectedPost(post); setShowReview(true); }} style={{ padding: '9px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, color: '#EF4444', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>Rejeter</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {pendingPosts.length > 0 && fReview.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'rgba(147,197,253,0.50)' }}>Aucune annonce ne correspond à votre recherche.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddUserModal open={showAddUser} onClose={() => setShowAddUser(false)} onAdded={handleUserAdded} />
      <AddAdminModal open={showAddAdmin} onClose={() => setShowAddAdmin(false)} onAdded={handleAdminAdded} />
      <EditUserModal open={!!editingUser} user={editingUser} onClose={() => setEditingUser(null)} onUpdated={handleUserUpdated} />
      <EditPostModal open={!!editingPost} post={editingPost} onClose={() => setEditingPost(null)} onUpdated={(updated) => { handlePostUpdated(updated); setEditingPost(null); }} />
      <AddPostModal open={showAddPost} onClose={() => setShowAddPost(false)} onAdded={handlePostAdded} />
      <PostReviewModal
        post={selectedPost}
        open={showReview}
        onClose={() => { setShowReview(false); setSelectedPost(null); }}
        onValidate={handleValidatePost}
        onReject={handleRejectPost}
      />
    </AppLayout>
  );
}