import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { LockKeyhole, LogOut, Plus, Trash2, Save, RefreshCw, Upload, LayoutDashboard, UserRound, FolderKanban, BriefcaseBusiness, Wrench, Award, GraduationCap, Mail } from "lucide-react";

const sections = [
  ["profile", "Profile", UserRound],
  ["projects", "Projects", FolderKanban],
  ["experience", "Experience", BriefcaseBusiness],
  ["skills", "Skills", Wrench],
  ["certifications", "Certifications", Award],
  ["education", "Education", GraduationCap],
  ["messages", "Messages", Mail]
];

const fields = {
  projects: [
    ["title", "Title"], ["description", "Description", "textarea"], ["tech", "Technologies (comma separated)", "tags"],
    ["link", "Project URL"], ["featured", "Featured (yes/no)", "boolean"], ["sort_order", "Sort order", "number"]
  ],
  experience: [
    ["role", "Role"], ["company", "Company"], ["period", "Period"], ["location", "Location"],
    ["description", "Responsibilities (one per line)", "lines"], ["sort_order", "Sort order", "number"]
  ],
  skills: [["category", "Category"], ["items", "Skills (comma separated)", "tags"], ["sort_order", "Sort order", "number"]],
  certifications: [["name", "Name"], ["issuer", "Issuer"], ["date", "Date"], ["details", "Details", "textarea"], ["sort_order", "Sort order", "number"]],
  education: [["degree", "Degree"], ["institution", "Institution"], ["period", "Period"], ["location", "Location"], ["details", "Details", "textarea"], ["sort_order", "Sort order", "number"]]
};

const empty = {
  projects: { title: "", description: "", tech: [], link: "", featured: false, sort_order: 0 },
  experience: { role: "", company: "", period: "", location: "", description: [], sort_order: 0 },
  skills: { category: "", items: [], sort_order: 0 },
  certifications: { name: "", issuer: "", date: "", details: "", sort_order: 0 },
  education: { degree: "", institution: "", period: "", location: "", details: "", sort_order: 0 }
};

function Login({ onLogin }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await api.post("/auth/login", { username, password }); onLogin(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="admin-login"><form className="login-card" onSubmit={submit}>
    <div className="login-logo"><LockKeyhole size={23} /></div><span className="eyebrow">NURADDINOV.CLOUD</span><h1>Admin access</h1><p className="muted">Sign in to manage your portfolio content.</p>
    <label>Username<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" /></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
    {error && <p className="error-text">{error}</p>}
    <button className="btn btn-primary full-btn" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <LockKeyhole size={16} /></button>
    <a className="back-link" href="/">← Back to portfolio</a>
  </form></main>;
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState("profile");
  const [data, setData] = useState([]);
  const [profile, setProfile] = useState({});
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cvPath, setCvPath] = useState("");

  useEffect(() => { api.get("/auth/me").then(() => setAuthenticated(true)).catch(() => {}).finally(() => setChecking(false)); }, []);
  useEffect(() => { if (authenticated) loadSection(); }, [authenticated, section]);

  async function loadSection() {
    setNotice("");
    try {
      if (section === "profile") setProfile(await api.get("/admin/profile"));
      else if (section === "messages") setData(await api.get("/admin/messages"));
      else if (section === "cv") setCvPath((await api.get("/admin/cv")).path);
      else setData(await api.get(`/admin/${section}`));
    } catch (err) { setNotice(err.message); }
  }

  function startNew() { setEditing("new"); setForm({ ...empty[section] }); }
  function startEdit(item) { setEditing(item.id); setForm({ ...item }); }

  async function saveItem(e) {
    e.preventDefault(); setBusy(true);
    const payload = { ...form };
    for (const f of fields[section] || []) {
      const [key, , type] = f;
      if (type === "tags" || type === "lines") payload[key] = String(payload[key] || "").split(type === "tags" ? "," : "\n").map(x => x.trim()).filter(Boolean);
      if (type === "boolean") payload[key] = Boolean(payload[key]);
      if (type === "number") payload[key] = Number(payload[key] || 0);
    }
    try {
      if (editing === "new") await api.post(`/admin/${section}`, payload);
      else await api.put(`/admin/${section}/${editing}`, payload);
      setEditing(null); setNotice("Changes saved."); await loadSection();
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  async function removeItem(id) {
    if (!window.confirm("Delete this item permanently?")) return;
    try { await api.delete(`/admin/${section}/${id}`); setNotice("Item deleted."); await loadSection(); }
    catch (err) { setNotice(err.message); }
  }

  async function saveProfile(e) {
    e.preventDefault(); setBusy(true);
    try { setProfile(await api.put("/admin/profile", profile)); setNotice("Profile updated."); }
    catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  async function logout() {
    await api.post("/auth/logout", {});
    setAuthenticated(false);
  }

  async function uploadCv(e) {
    const file = e.target.files?.[0]; if (!file) return;
    const body = new FormData(); body.append("cv", file);
    try {
      const result = await api.post("/admin/upload-cv", body);
      setCvPath(result.path); setNotice("CV uploaded successfully.");
    } catch (err) { setNotice(err.message); }
  }

  if (checking) return <main className="page-center"><div className="loader" /></main>;
  if (!authenticated) return <Login onLogin={() => setAuthenticated(true)} />;

  const current = sections.find(s => s[0] === section);
  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <a className="brand" href="/"><span className="brand-mark">IN</span><span>portfolio<span className="brand-dot">.admin</span></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      {sections.map(([id, label, Icon]) => <button key={id} className={`side-link ${section === id ? "active" : ""}`} onClick={() => { setSection(id); setEditing(null); }}><Icon size={17} /> {label}</button>)}
      <button className={`side-link ${section === "cv" ? "active" : ""}`} onClick={() => { setSection("cv"); setEditing(null); }}><Upload size={17} /> CV upload</button>
      <div className="sidebar-bottom"><a href="/" className="side-link"><LayoutDashboard size={17} /> View website</a><button className="side-link" onClick={logout}><LogOut size={17} /> Sign out</button></div>
    </aside>
    <main className="admin-main">
      <header className="admin-top"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h1>{section === "cv" ? "CV upload" : current?.[1] || "Dashboard"}</h1></div><button className="btn btn-outline small-btn" onClick={loadSection}><RefreshCw size={15} /> Refresh</button></header>
      {notice && <div className="notice">{notice}</div>}
      {section === "profile" && <form className="admin-panel profile-form" onSubmit={saveProfile}>
        <div className="panel-heading"><div><h2>Public profile</h2><p>These details appear across your portfolio.</p></div><button className="btn btn-primary" disabled={busy}><Save size={15} /> Save profile</button></div>
        <div className="admin-form-grid">
          {Object.entries({ name: "Full name", title: "Professional title", location: "Location", email: "Email", phone: "Phone", linkedin: "LinkedIn URL", github: "GitHub URL", website: "Website URL", availability: "Availability line", summary: "Hero summary", about: "About text" }).map(([key, label]) =>
            <label className={["summary", "about"].includes(key) ? "wide-field" : ""} key={key}>{label}
              {["summary", "about"].includes(key) ? <textarea rows="4" value={profile[key] || ""} onChange={e => setProfile({ ...profile, [key]: e.target.value })} /> :
              <input value={profile[key] || ""} onChange={e => setProfile({ ...profile, [key]: e.target.value })} />}
            </label>)}
        </div>
      </form>}
      {fields[section] && <div className="admin-panel">
        <div className="panel-heading"><div><h2>Manage {section}</h2><p>Create, edit or remove portfolio entries.</p></div><button className="btn btn-primary" onClick={startNew}><Plus size={16} /> Add new</button></div>
        {editing !== null && <form className="editor-form" onSubmit={saveItem}><h3>{editing === "new" ? "Create entry" : "Edit entry"}</h3><div className="admin-form-grid">
          {fields[section].map(([key, label, type]) => <label className={["textarea", "tags", "lines"].includes(type) ? "wide-field" : ""} key={key}>{label}
            {type === "textarea" || type === "lines" || type === "tags" ? <textarea rows={type === "textarea" ? 4 : 3} value={Array.isArray(form[key]) ? form[key].join(type === "lines" ? "\n" : ", ") : form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} /> :
            type === "boolean" ? <input type="checkbox" checked={Boolean(form[key])} onChange={e => setForm({ ...form, [key]: e.target.checked })} /> :
            <input type={type === "number" ? "number" : "text"} value={form[key] ?? ""} onChange={e => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })} />}
          </label>)}
        </div><div className="editor-actions"><button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}><Save size={15} /> Save entry</button></div></form>}
        <div className="admin-list">{data.map(item => <div className="admin-list-item" key={item.id}><div><b>{item.title || item.role || item.category || item.name || item.degree}</b><span>{item.company || item.issuer || item.institution || item.period || (item.items || item.tech || []).join(", ")}</span></div><div className="list-actions"><button onClick={() => startEdit(item)}>Edit</button><button className="delete-action" onClick={() => removeItem(item.id)}><Trash2 size={15} /></button></div></div>)}</div>
      </div>}
      {section === "messages" && <div className="admin-panel"><div className="panel-heading"><div><h2>Contact messages</h2><p>Messages submitted through your public contact form.</p></div></div>
        {data.length === 0 ? <p className="muted">No messages yet.</p> : data.map(m => <article className="message-card" key={m.id}><div><b>{m.name}</b><a href={`mailto:${m.email}`}>{m.email}</a><span>{new Date(m.created_at + "Z").toLocaleString()}</span></div><h4>{m.subject || "No subject"}</h4><p>{m.message}</p><div className="list-actions"><button onClick={() => api.patch(`/admin/messages/${m.id}/read`).then(loadSection)}>Mark read</button><button className="delete-action" onClick={() => api.delete(`/admin/messages/${m.id}`).then(loadSection)}><Trash2 size={15} /></button></div></article>)}
      </div>}
      {section === "cv" && <div className="admin-panel"><div className="panel-heading"><div><h2>Upload your CV</h2><p>PDF only. Maximum file size: 8 MB.</p></div></div><label className="upload-drop"><Upload size={25} /><b>Choose a PDF file</b><span>Upload a new CV to replace the public download file.</span><input type="file" accept="application/pdf,.pdf" onChange={uploadCv} /></label>{cvPath && <p className="muted">Current file: {cvPath}</p>}</div>}
      <footer className="admin-footer">nuraddinov.cloud · Content is stored in your local SQLite database.</footer>
    </main>
  </div>;
}
