import { useState, useEffect } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";
const USERNAME = process.env.REACT_APP_USERNAME || "yourname";

function App() {
  const [songs, setSongs] = useState([]);
  const [form, setForm] = useState({ title: "", artist: "", genre: "" });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  const BASE = `${API_URL}/${USERNAME}/songs`;

  useEffect(() => { fetchSongs(); }, []);

  const fetchSongs = async () => {
    const res = await fetch(BASE);
    const data = await res.json();
    setSongs(data);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.artist || !form.genre) {
      setMessage("Please fill in all fields.");
      return;
    }
    if (editId) {
      await fetch(`${BASE}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      setMessage("Song updated!");
      setEditId(null);
    } else {
      await fetch(BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      setMessage("Song added!");
    }
    setForm({ title: "", artist: "", genre: "" });
    fetchSongs();
  };

  const handleEdit = (song) => {
    setForm({ title: song.title, artist: song.artist, genre: song.genre });
    setEditId(song.id);
    setMessage("");
  };

  const handleDelete = async (id) => {
    await fetch(`${BASE}/${id}`, { method: "DELETE" });
    setMessage("Song deleted.");
    fetchSongs();
  };

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "Arial, sans-serif", padding: "0 20px" }}>
      <h1 style={{ textAlign: "center", color: "#333" }}>🎵 Song App</h1>

      {message && (
        <p style={{ background: "#d4edda", color: "#155724", padding: "10px", borderRadius: "6px" }}>
          {message}
        </p>
      )}

      <div style={{ background: "#f8f9fa", padding: "20px", borderRadius: "8px", marginBottom: "30px" }}>
        <h3>{editId ? "Edit Song" : "Add New Song"}</h3>
        <input
          placeholder="Title"
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          style={inputStyle}
        />
        <input
          placeholder="Artist"
          value={form.artist}
          onChange={e => setForm({ ...form, artist: e.target.value })}
          style={inputStyle}
        />
        <input
          placeholder="Genre"
          value={form.genre}
          onChange={e => setForm({ ...form, genre: e.target.value })}
          style={inputStyle}
        />
        <button onClick={handleSubmit} style={btnStyle("#28a745")}>
          {editId ? "Update Song" : "Add Song"}
        </button>
        {editId && (
          <button onClick={() => { setEditId(null); setForm({ title: "", artist: "", genre: "" }); }} style={btnStyle("#6c757d")}>
            Cancel
          </button>
        )}
      </div>

      <h3>All Songs ({songs.length})</h3>
      {songs.length === 0 ? (
        <p>No songs yet. Add one above!</p>
      ) : (
        songs.map(song => (
          <div key={song.id} style={{ background: "#fff", border: "1px solid #dee2e6", borderRadius: "8px", padding: "15px", marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: "16px" }}>{song.title}</strong>
              <p style={{ margin: "4px 0", color: "#555" }}>🎤 {song.artist}</p>
              <span style={{ background: "#e9ecef", padding: "2px 8px", borderRadius: "4px", fontSize: "13px" }}>{song.genre}</span>
            </div>
            <div>
              <button onClick={() => handleEdit(song)} style={btnStyle("#007bff")}>Edit</button>
              <button onClick={() => handleDelete(song.id)} style={btnStyle("#dc3545")}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const inputStyle = {
  display: "block", width: "100%", padding: "10px",
  marginBottom: "10px", borderRadius: "6px",
  border: "1px solid #ced4da", fontSize: "14px", boxSizing: "border-box"
};

const btnStyle = (bg) => ({
  background: bg, color: "#fff", border: "none",
  padding: "8px 16px", borderRadius: "6px",
  cursor: "pointer", marginRight: "8px", fontSize: "14px"
});

export default App;