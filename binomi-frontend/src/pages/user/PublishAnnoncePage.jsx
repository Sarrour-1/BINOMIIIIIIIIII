import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Btn, Spinner } from '../../components/common/UI';
import { colocAPI } from '../../services/api';

export default function PublishAnnoncePage() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    titre: '',
    description: '',
    ville: '',
    departement: '',
    emplacement: '',
    loyer: '',
    superficie: '',
    chambres: '', // nombre de chambres
    type: '', // type d'occupant
    disponible: '',
    capacite: '',
    colocataires: '',
    image: null
  });

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (file) => {
    setForm({ ...form, image: file });
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const data = new FormData();
      data.append("titre", form.titre);
      data.append("description", form.description);
      data.append("ville", form.ville);
      data.append("departement", form.departement);
      data.append("emplacement", form.emplacement);
      data.append("loyer", form.loyer ? Number(form.loyer) : 0);
      data.append("superficie", form.superficie ? Number(form.superficie) : 0);
      data.append("nombreColoc", form.chambres || ""); // Champs = nombre de chambres
      data.append("typeChambre", form.type || ""); // Champs = type d'occupant
      data.append("disponible", form.disponible);
      data.append("capacite", form.capacite ? Number(form.capacite) : 1);
      data.append("colocataires", form.colocataires);
      if (form.image) {
        data.append("image", form.image);
      }

      await colocAPI.create(data);
      navigate('/mes-annonces');

    } catch {
      alert("Erreur publication");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <Topbar title="Publier une annonce" />

      {/* 🔥 DARK SELECT FIX */}
      <style>{`
        select {
          background: rgba(255,255,255,0.04);
          color: #E8EEF4;
          border: 1px solid rgba(255,255,255,0.08);
        }

        select option {
          background: #111923;
          color: #ffffff;
        }

        select option:hover {
          background: #071630;
        }

        select option:checked {
          background: #22D3EE;
          color: white;
        }
      `}</style>

      <div style={container}>

        {/* LEFT */}
        <div style={card}>
          <h3 style={title}>Informations générales</h3>

          <input
            name="titre"
            placeholder="Titre"
            value={form.titre}
            onChange={handleChange}
            style={input}
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            style={{ ...input, minHeight: 100 }}
          />

          <div style={row}>
            <input
              name="loyer"
              type="number"
              placeholder="Loyer (DT)"
              value={form.loyer}
              onChange={handleChange}
              style={input}
            />

            <input
              name="superficie"
              type="number"
              placeholder="Superficie (m²)"
              value={form.superficie}
              onChange={handleChange}
              style={input}
            />
          </div>

          {/* VILLE */}
          <div style={{ position: "relative", marginTop: 12 }}>
            <span style={icon}>📍</span>

            <select
              value={form.ville}
              onChange={(e) => setForm(p => ({ ...p, ville: e.target.value }))}
              style={select}
            >
              <option value="">Choisir une ville</option>
              {["Tunis","Sousse","Sfax","Monastir","Ariana","La Marsa","Carthage"].map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          {/* CAPACITE */}
          <div style={{ position: "relative", marginTop: 12 }}>
            <span style={icon}>👥</span>

            <select
              value={form.capacite}
              onChange={(e) => setForm(p => ({ ...p, capacite: e.target.value }))}
              style={select}
            >
              <option value="">Capacité</option>
              {["1","2","3","4","5+"].map(v => (
                <option key={v} value={v}>{v} personnes</option>
              ))}
            </select>
          </div>

        </div> {/* ✅ FIX: fermeture du LEFT */}

        {/* RIGHT */}
        <div style={card}>
          <h3 style={title}>Photo du logement</h3>

          <div
            style={uploadBox}
            onClick={() => document.getElementById('fileInput').click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleImage(e.dataTransfer.files[0]);
            }}
          >
            {preview ? (
              <img src={preview} alt="" style={previewImg} />
            ) : (
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize:28 }}>📷</div>
                <div style={{ fontSize:12, color:'#9CA3AF' }}>
                  Cliquez ou glissez une image
                </div>
              </div>
            )}
          </div>

          <input
            id="fileInput"
            type="file"
            hidden
            onChange={(e) => handleImage(e.target.files[0])}
          />

          <div style={{ marginTop:20 }}>
            <Btn full onClick={handleSubmit} disabled={loading}>
              {loading ? <Spinner size={20}/> : "Publier l'annonce"}
            </Btn>
          </div>

        </div>

      </div>
    </AppLayout>
  );
}

/* ===== STYLES ===== */

const container = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 20,
  padding: 20,
};

const card = {
  background: '#071630',
  padding: 20,
  borderRadius: 20,
  border: '1px solid rgba(255,255,255,0.07)'
};

const title = {
  marginBottom: 15,
  fontWeight: 800,
  color: '#fff'
};

const row = {
  display: 'flex',
  gap: 10
};

const input = {
  width: "100%",
  padding: "12px",
  borderRadius: 12,
  background: "rgba(255,255,255,0.04)",
  color: "#fff",
  caretColor: "#22D3EE",
  border: "1px solid rgba(255,255,255,0.08)",
  outline: "none",
  marginTop: 10
};

const select = {
  width: "100%",
  padding: "12px 14px 12px 38px",
  borderRadius: 12,
  background: "rgba(255,255,255,0.04)",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.08)",
  outline: "none"
};

const icon = {
  position: "absolute",
  left: 12,
  top: "50%",
  transform: "translateY(-50%)"
};

const uploadBox = {
  height: 220,
  border: '2px dashed rgba(255,255,255,0.2)',
  borderRadius: 16,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  overflow: 'hidden',
  background: 'rgba(255,255,255,0.02)'
};

const previewImg = {
  width: '100%',
  height: '100%',
  objectFit: 'cover'
};