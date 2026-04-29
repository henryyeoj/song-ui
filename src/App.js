import { useState, useEffect } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";
const USERNAME = process.env.REACT_APP_USERNAME || "henryyeoj";
const BASE = `${API_URL}/${USERNAME}/songs`;

function App() {
  const [songs, setSongs] = useState([]);
  const [form, setForm] = useState({ title: "", artist: "", genre: "", videoUrl: "" });
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchSongs(); }, []);

  const fetchSongs = async () => {
    const res = await fetch(BASE);
    const data = await res.json();
    setSongs(data);
    if (data.length > 0) setSelected(prev => prev ?? data[0]);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.artist || !form.genre || !form.videoUrl) {
      setMessage("Please fill in all fields."); return;
    }
    if (editId) {
      await fetch(`${BASE}/${editId}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      setMessage("✅ Song updated!"); setEditId(null);
    } else {
      await fetch(BASE, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      setMessage("✅ Song added!");
    }
    setForm({ title: "", artist: "", genre: "", videoUrl: "" });
    setShowForm(false);
    fetchSongs();
  };

  const handleEdit = (song) => {
    setForm({ title: song.title, artist: song.artist, genre: song.genre, videoUrl: song.videoUrl || "" });
    setEditId(song.id); setShowForm(true); setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this song?")) return;
    await fetch(`${BASE}/${id}`, { method: "DELETE" });
    setMessage("🗑️ Song deleted.");
    setSelected(songs.find(s => s.id !== id) || null);
    fetchSongs();
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    if (url.includes("embed")) return url;
    const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : url;
  };

  const getThumb = (url) => {
    if (!url) return null;
    const embed = getEmbedUrl(url);
    const id = embed?.split("/embed/")[1]?.split("?")[0];
    return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null;
  };

  return (
    <div style={{ background: "#0f0f0f", minHeight: "100vh", color: "#fff", fontFamily: "Roboto, Arial, sans-serif" }}>

      {/* HEADER */}
      <div style={{
        background: "#0f0f0f", padding: "10px 16px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid #272727", position: "sticky", top: 0, zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{
            background: "#ff0000", borderRadius: "6px",
            padding: "4px 10px", fontSize: "16px", fontWeight: "900"
          }}>▶</div>
          <span style={{ fontSize: "18px", fontWeight: "700", letterSpacing: "-0.5px" }}>YeojTube</span>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ title: "", artist: "", genre: "", videoUrl: "" }); setMessage(""); }}
          style={{
            background: showForm ? "#333" : "#ff0000", color: "#fff",
            border: "none", padding: "8px 16px", borderRadius: "20px",
            cursor: "pointer", fontSize: "13px", fontWeight: "bold"
          }}>
          {showForm ? "✕ Cancel" : "+ Add Song"}
        </button>
      </div>

      {/* ADD/EDIT FORM */}
      {showForm && (
        <div style={{ background: "#212121", padding: "16px 20px", borderBottom: "2px solid #ff0000" }}>
          <h3 style={{ margin: "0 0 12px", fontSize: "15px" }}>{editId ? "✏️ Edit Song" : "➕ Add New Song"}</h3>
          {message && <p style={{ background: "#166534", color: "#bbf7d0", padding: "8px 12px", borderRadius: "6px", marginBottom: "10px", fontSize: "13px" }}>{message}</p>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
            <input placeholder="Song Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} />
            <input placeholder="Artist" value={form.artist} onChange={e => setForm({ ...form, artist: e.target.value })} style={inputStyle} />
            <input placeholder="Genre" value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })} style={inputStyle} />
            <input placeholder="YouTube URL (https://youtube.com/watch?v=...)" value={form.videoUrl} onChange={e => setForm({ ...form, videoUrl: e.target.value })} style={inputStyle} />
          </div>
          <button onClick={handleSubmit} style={{ background: "#ff0000", color: "#fff", border: "none", padding: "9px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" }}>
            {editId ? "Update" : "Add Song"}
          </button>
        </div>
      )}

      {/* SUCCESS/DELETE MESSAGE */}
      {message && !showForm && (
        <div style={{ background: "#166534", color: "#bbf7d0", padding: "8px 20px", fontSize: "13px" }}>{message}</div>
      )}

      {/* MAIN LAYOUT */}
      <div style={{ display: "flex" }}>

        {/* LEFT: VIDEO PLAYER */}
        <div style={{ flex: 1, padding: "20px", minWidth: 0 }}>
          {selected ? (
            <>
              {/* Video */}
              <div style={{
                position: "relative", paddingBottom: "56.25%", height: 0,
                background: "#000", borderRadius: "10px", overflow: "hidden", marginBottom: "14px"
              }}>
                <iframe
                  key={selected.id}
                  src={getEmbedUrl(selected.videoUrl)}
                  title={selected.title}
                  style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              {/* Title & Info */}
              <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "700", lineHeight: "1.3" }}>{selected.title}</h2>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ background: "#ff0000", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>🎵</div>
                  <div>
                    <p style={{ margin: 0, fontWeight: "600", fontSize: "14px" }}>{selected.artist}</p>
                    <span style={{ fontSize: "12px", color: "#aaa" }}>{selected.genre}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => handleEdit(selected)} style={{ background: "#272727", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "20px", cursor: "pointer", fontSize: "13px" }}>✏️ Edit</button>
                  <button onClick={() => handleDelete(selected.id)} style={{ background: "#272727", color: "#ff4444", border: "none", padding: "8px 16px", borderRadius: "20px", cursor: "pointer", fontSize: "13px" }}>🗑️ Delete</button>
                </div>
              </div>

              {/* Divider */}
              <div style={{ borderTop: "1px solid #272727", margin: "16px 0" }} />

              {/* Description Box */}
              <div style={{ background: "#272727", borderRadius: "10px", padding: "14px 16px" }}>
                <p style={{ margin: 0, fontSize: "13px", color: "#ccc", lineHeight: "1.6" }}>
                  🇵🇭 <strong style={{ color: "#fff" }}>{selected.title}</strong> by <strong style={{ color: "#fff" }}>{selected.artist}</strong><br />
                  Genre: {selected.genre}<br />
                  <span style={{ color: "#aaa" }}>Part of the YeojTube Top OPM Playlist</span>
                </p>
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#aaa" }}>
              <div style={{ fontSize: "60px", marginBottom: "16px" }}>🎵</div>
              <p>Select a song to play</p>
            </div>
          )}
        </div>

        {/* RIGHT: SIDEBAR */}
        <div style={{
          width: "370px", flexShrink: 0, borderLeft: "1px solid #272727",
          height: "calc(100vh - 57px)", overflowY: "auto",
          position: "sticky", top: "57px"
        }}>
          <div style={{ padding: "12px 14px", borderBottom: "1px solid #272727" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#aaa", fontWeight: "600" }}>• {songs.length} TOP SONGS</p>
          </div>

          {songs.map((song, index) => (
            <div
              key={song.id}
              onClick={() => { setSelected(song); setMessage(""); }}
              style={{
                display: "flex", gap: "8px", padding: "8px 12px",
                cursor: "pointer", alignItems: "flex-start",
                background: selected?.id === song.id ? "#272727" : "transparent",
                borderBottom: "1px solid #1a1a1a",
                transition: "background 0.15s"
              }}
            >
              <span style={{ fontSize: "12px", color: "#aaa", minWidth: "18px", paddingTop: "6px", textAlign: "right" }}>{index + 1}</span>
              {/* Thumbnail */}
              <div style={{ width: "120px", height: "68px", borderRadius: "6px", overflow: "hidden", flexShrink: 0, background: "#333" }}>
                {getThumb(song.videoUrl)
                  ? <img src={getThumb(song.videoUrl)} alt={song.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>🎵</div>
                }
              </div>
              {/* Info */}
              <div style={{ flex: 1, overflow: "hidden" }}>
                <p style={{
                  margin: "0 0 3px", fontSize: "13px", lineHeight: "1.3",
                  fontWeight: selected?.id === song.id ? "700" : "500",
                  color: selected?.id === song.id ? "#fff" : "#e0e0e0",
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                }}>{song.title}</p>
                <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#aaa" }}>{song.artist}</p>
                <span style={{ fontSize: "11px", background: "#333", padding: "1px 7px", borderRadius: "10px", color: "#bbb" }}>{song.genre}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 12px", borderRadius: "6px",
  border: "1px solid #444", fontSize: "13px",
  background: "#2a2a2a", color: "#fff", boxSizing: "border-box"
};

export default App;