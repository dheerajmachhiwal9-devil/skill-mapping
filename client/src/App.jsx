import React, { createContext, useContext, useEffect, useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, UserRound, FileUp, Target, BriefcaseBusiness, LogOut, GraduationCap, Menu, X, ShieldCheck } from "lucide-react";
import api from "./api";

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);
const errorText = e => e.response?.data?.message || "Something went wrong. Check that the API server is running.";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("skillmap_token")) api.get("/auth/me").then(r => setUser(r.data.user)).catch(() => localStorage.removeItem("skillmap_token")).finally(() => setLoading(false));
    else setLoading(false);
  }, []);
  const login = async values => { const r = await api.post("/auth/login", values); localStorage.setItem("skillmap_token", r.data.token); setUser(r.data.user); };
  const register = async values => { const r = await api.post("/auth/register", values); localStorage.setItem("skillmap_token", r.data.token); setUser(r.data.user); };
  const logout = () => { localStorage.removeItem("skillmap_token"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

function Protected({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center">Loading SKILLMAP…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", "Overview", LayoutDashboard], ["/profile", "My Profile", UserRound],
    ["/resume", "Resume Analyzer", FileUp], ["/analysis", "Skill Analysis", Target],
    ["/opportunities", "Opportunities", BriefcaseBusiness],
    ...(user?.role === "admin" ? [["/admin", "Admin", ShieldCheck]] : [])
  ];
  return <div className="app-shell">
    <aside className={open ? "sidebar open" : "sidebar"}>
      <div className="brand"><div className="brand-icon"><GraduationCap size={23}/></div><div><b>SKILLMAP</b><small>Skill Intelligence</small></div><button className="icon-btn mobile-close" onClick={() => setOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(([to,label,Icon]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div className="user-mini"><b>{user?.name}</b><small>{user?.role === "admin" ? "Administrator" : "Student"}</small></div><button title="Sign out" className="icon-btn" onClick={logout}><LogOut size={18}/></button></div>
    </aside>
    {open && <div className="scrim" onClick={() => setOpen(false)}/>}
    <main className="main-area"><header className="topbar"><button className="icon-btn menu-btn" onClick={() => setOpen(true)}><Menu/></button><span>Dynamic Skill Intelligence Platform</span><div className="top-user">{user?.name}</div></header><div className="page">{children}</div></main>
  </div>;
}

function PageTitle({ eyebrow = "YOUR WORKSPACE", title, subtitle, action }) {
  return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}
function Notice({ children, type = "info" }) { return children ? <div className={`notice ${type}`}>{children}</div> : null; }

function AuthPage({ mode }) {
  const { login, register, user } = useAuth(); const nav = useNavigate();
  const [form, setForm] = useState({ name:"", email:"", password:"", college:"", branch:"Computer Science", year:"1st Year" });
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await (mode === "login" ? login({email:form.email,password:form.password}) : register(form)); nav("/"); } catch(err) { setError(errorText(err)); } finally { setBusy(false); } };
  return <div className="auth-screen"><div className="auth-art"><div className="brand light"><div className="brand-icon"><GraduationCap/></div><b>SKILLMAP</b></div><div className="art-copy"><span className="pill">SMARTER CAREER PATHS</span><h1>Turn your skills into<br/><em>opportunities.</em></h1><p>Understand your strengths, close your skill gaps, and get ready for the industry.</p><div className="art-stat"><div><b>01</b><small>Discover skills</small></div><div><b>02</b><small>Bridge the gap</small></div><div><b>03</b><small>Get matched</small></div></div></div><div className="orb orb-one"/><div className="orb orb-two"/></div>
    <div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><div className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</div><h2>{mode === "login" ? "Sign in to SKILLMAP" : "Create your account"}</h2><p className="muted">{mode === "login" ? "Continue building your career profile." : "Create a student profile to begin your skill journey."}</p><Notice type="error">{error}</Notice>
      {mode === "register" && <><label>Full name<input name="name" value={form.name} onChange={change} required placeholder="Your name"/></label><label>College<input name="college" value={form.college} onChange={change} placeholder="College / university"/></label><div className="form-row"><label>Branch<input name="branch" value={form.branch} onChange={change}/></label><label>Year<select name="year" value={form.year} onChange={change}><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Graduate</option></select></label></div></>}
      <label>Email address<input type="email" name="email" value={form.email} onChange={change} required placeholder="you@example.com"/></label><label>Password<input type="password" name="password" value={form.password} onChange={change} required minLength="8" placeholder="At least 8 characters"/></label><button className="primary full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button><div className="auth-switch">{mode === "login" ? "New to SKILLMAP?" : "Already have an account?"} <NavLink to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create account" : "Sign in"}</NavLink></div></form></div>
  </div>;
}

function Dashboard() {
  const { user } = useAuth(); const [roles,setRoles] = useState([]); const [opps,setOpps] = useState([]); const [error,setError] = useState("");
  useEffect(() => { Promise.all([api.get("/analysis/roles"),api.get("/opportunities")]).then(([r,o])=>{setRoles(r.data.roles);setOpps(o.data.opportunities)}).catch(e=>setError(errorText(e))); },[]);
  const skillCount = user?.skills?.length || 0;
  return <><PageTitle title={`Hello, ${user?.name?.split(" ")[0] || "Student"}`} subtitle="Your career readiness at a glance."/><Notice type="error">{error}</Notice>
    <div className="welcome-banner"><div><span className="pill">YOUR CAREER JOURNEY</span><h2>Build skills that matter.</h2><p>Track your capabilities against evolving industry expectations.</p></div><div className="banner-mark"><Target size={62}/></div></div>
    <div className="stats-grid"><Stat label="Skills identified" value={skillCount} hint="From your profile and resume" icon={Target}/><Stat label="Career pathways" value={roles.length} hint="Explore target job roles" icon={GraduationCap}/><Stat label="Matched opportunities" value={opps.filter(o=>o.matchScore>0).length} hint="Based on your current skills" icon={BriefcaseBusiness}/></div>
    <div className="section-heading"><div><h2>Quick actions</h2><p>Keep your profile moving forward.</p></div></div>
    <div className="quick-grid"><Quick to="/resume" icon={FileUp} title="Analyze your resume" desc="Upload a PDF and identify your skills."/><Quick to="/analysis" icon={Target} title="Find your skill gaps" desc="Compare your skills with a target role."/><Quick to="/opportunities" icon={BriefcaseBusiness} title="Explore opportunities" desc="See internships and jobs that may fit."/></div>
    <div className="section-heading"><div><h2>Explore career pathways</h2><p>Choose a role to understand its required skills.</p></div><NavLink to="/analysis" className="text-link">View analysis →</NavLink></div>
    <div className="role-grid">{roles.slice(0,3).map(r=><div className="card role-card" key={r._id}><span className="role-icon"><Target/></span><div className="eyebrow">{r.category}</div><h3>{r.title}</h3><p>{r.description}</p><span className="tag">{r.requiredSkills.length} core skills</span></div>)}</div>
  </>;
}
function Stat({label,value,hint,icon:Icon}) { return <div className="card stat-card"><div className="stat-top"><span>{label}</span><Icon size={19}/></div><strong>{value}</strong><small>{hint}</small></div>; }
function Quick({to,icon:Icon,title,desc}) { return <NavLink to={to} className="card quick-card"><span className="quick-icon"><Icon/></span><div><h3>{title}</h3><p>{desc}</p><span className="text-link">Open →</span></div></NavLink>; }

function Profile() {
  const {user,setUser}=useAuth(); const [form,setForm]=useState({name:user.name,college:user.college||"",branch:user.branch||"",year:user.year||""}); const [message,setMessage]=useState(""); const [error,setError]=useState("");
  const save=async e=>{e.preventDefault();setMessage("");setError("");try{const r=await api.put("/profile",form);setUser({...user,...r.data.user});setMessage("Profile updated successfully.");}catch(err){setError(errorText(err));}};
  return <><PageTitle title="My profile" subtitle="Keep your academic and personal information up to date."/><div className="card form-card"><form onSubmit={save}><div className="form-grid"><label>Full name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>Email address<input value={user.email} disabled/></label><label>College<input value={form.college} onChange={e=>setForm({...form,college:e.target.value})}/></label><label>Branch<input value={form.branch} onChange={e=>setForm({...form,branch:e.target.value})}/></label><label>Academic year<select value={form.year} onChange={e=>setForm({...form,year:e.target.value})}><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Graduate</option></select></label></div><Notice>{message}</Notice><Notice type="error">{error}</Notice><button className="primary">Save changes</button></form></div><div className="card skill-card"><h3>Current detected skills</h3><div className="chips">{(user.skills||[]).length ? user.skills.map(s=><span className="chip" key={s}>{s}</span>) : <p className="muted">No skills yet. Upload your resume to detect skills.</p>}</div></div></>;
}

function Resume() {
  const [file,setFile]=useState(null); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [result,setResult]=useState(null); const {setUser,user}=useAuth();
  const upload=async e=>{e.preventDefault();if(!file)return;setBusy(true);setError("");setResult(null);const data=new FormData();data.append("resume",file);try{const r=await api.post("/profile/resume",data,{headers:{"Content-Type":"multipart/form-data"}});setResult(r.data);setUser({...user,...r.data.user});}catch(err){setError(errorText(err));}finally{setBusy(false);}};
  return <><PageTitle title="Resume analyzer" subtitle="Upload a text-based PDF resume to extract your skills."/><div className="upload-layout"><div className="card upload-card"><div className="upload-symbol"><FileUp size={30}/></div><h2>Upload your resume</h2><p>PDF only · Maximum file size 5 MB</p><form onSubmit={upload}><label className="file-drop"><input type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files[0]||null)}/><FileUp size={22}/><b>{file ? file.name : "Choose a PDF file"}</b><small>{file ? `${(file.size/1024/1024).toFixed(2)} MB` : "or click here to browse"}</small></label><button className="primary full" disabled={!file||busy}>{busy?"Analyzing resume…":"Analyze resume"}</button></form><Notice type="error">{error}</Notice><div className="hint">Tip: Use a PDF with selectable text. Scanned image-only PDFs are not supported in this starter.</div></div><div className="card info-card"><h3>What happens next?</h3><div className="info-step"><b>01</b><div><strong>Text extraction</strong><p>Resume text is extracted securely by the API.</p></div></div><div className="info-step"><b>02</b><div><strong>Skill detection</strong><p>Known technology and professional skills are identified.</p></div></div><div className="info-step"><b>03</b><div><strong>Skill mapping</strong><p>Your skills become available for role comparisons.</p></div></div></div></div>
    {result&&<div className="card result-card"><div className="success-line">✓ {result.message}</div><h3>Detected skills ({result.skills.length})</h3><div className="chips">{result.skills.length?result.skills.map(s=><span className="chip" key={s}>{s}</span>):<span className="muted">No known skills found. Add them manually in your profile or expand the skill dictionary.</span>}</div></div>}
  </>;
}

function Analysis() {
  const [roles,setRoles]=useState([]); const [roleId,setRoleId]=useState(""); const [data,setData]=useState(null); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  useEffect(()=>{api.get("/analysis/roles").then(r=>{setRoles(r.data.roles);if(r.data.roles[0])setRoleId(r.data.roles[0]._id)}).catch(e=>setError(errorText(e)));},[]);
  const analyze=async()=>{if(!roleId)return;setBusy(true);setError("");try{const r=await api.get(`/analysis/gap/${roleId}`);setData(r.data);}catch(e){setError(errorText(e));}finally{setBusy(false);}};
  useEffect(()=>{if(roleId)analyze();},[roleId]);
  return <><PageTitle title="Skill gap analysis" subtitle="Compare your current capabilities with a career role."/><div className="card selector-card"><label>Choose a target role<select value={roleId} onChange={e=>setRoleId(e.target.value)}>{roles.map(r=><option key={r._id} value={r._id}>{r.title}</option>)}</select></label><button className="primary" onClick={analyze} disabled={!roleId||busy}>{busy?"Analyzing…":"Analyze skills"}</button></div><Notice type="error">{error}</Notice>
    {data&&<><div className="analysis-summary"><div className="card score-card"><div className="eyebrow">ROLE READINESS</div><div className="score">{data.score}<small>%</small></div><div className="progress"><span style={{width:`${data.score}%`}}/></div><p>{data.matched.length} of {data.role.requiredSkills.length} required skills matched for {data.role.title}.</p></div><div className="card breakdown-card"><h3>Skill breakdown</h3><div className="break-row"><span className="dot green"/>Matched <b>{data.matched.length}</b></div><div className="break-row"><span className="dot orange"/>Skills to develop <b>{data.missing.length}</b></div></div></div>
      <div className="two-col"><div className="card skill-card"><h3>Skills you have</h3><div className="chips">{data.matched.length?data.matched.map(s=><span className="chip good" key={s}>{s}</span>):<p className="muted">No matching skills yet.</p>}</div></div><div className="card skill-card"><h3>Skills to develop</h3><div className="chips">{data.missing.length?data.missing.map(s=><span className="chip missing" key={s}>{s}</span>):<p className="muted">Great! All listed role skills are matched.</p>}</div></div></div>
      <div className="card roadmap"><div className="section-heading"><div><h3>Your improvement roadmap</h3><p>Practical next steps based on missing role skills.</p></div></div>{data.roadmap.length?data.roadmap.map((item,i)=><div className="roadmap-item" key={item.skill}><span className="roadmap-number">{String(i+1).padStart(2,"0")}</span><div><b>{item.skill}</b><p>{item.suggestion}</p></div><span className={`priority ${item.priority.toLowerCase()}`}>{item.priority}</span></div>):<p className="muted">No skill gaps found for this role.</p>}</div></>}
  </>;
}

function Opportunities() {
  const [items,setItems]=useState([]);const [error,setError]=useState("");const [sample,setSample]=useState(false);
  useEffect(()=>{api.get("/opportunities").then(r=>{setItems(r.data.opportunities);setSample(r.data.sampleData)}).catch(e=>setError(errorText(e)));},[]);
  return <><PageTitle title="Opportunities" subtitle="Explore sample internships and jobs ranked by your skill match."/><Notice type="error">{error}</Notice>{sample&&<Notice>These are sample prototype listings, not verified live vacancies. Replace them with employer-approved opportunities before launch.</Notice>}<div className="opportunity-list">{items.map(item=><div className="card opportunity" key={item.id}><div className="opp-icon"><BriefcaseBusiness/></div><div className="opp-main"><div className="opp-meta"><span className="tag">{item.type}</span><span>{item.location}</span></div><h3>{item.title}</h3><p>{item.company}</p><div className="chips">{item.skills.map(s=><span className={`chip ${item.matchedSkills.includes(s)?"good":""}`} key={s}>{s}</span>)}</div><small className="muted">{item.matchedSkills.length} matching skills: {item.matchedSkills.join(", ")||"Build relevant skills to improve your match."}</small></div><div className="match-box"><b>{item.matchScore}%</b><small>skill match</small><a href={item.applyUrl} target="_blank" rel="noreferrer">View listing ↗</a></div></div>)}</div></>;
}

function Admin() {
  const [data,setData]=useState(null);const [error,setError]=useState("");
  useEffect(()=>{api.get("/admin/overview").then(r=>setData(r.data)).catch(e=>setError(errorText(e)));},[]);
  return <><PageTitle eyebrow="ADMINISTRATION" title="Platform overview" subtitle="A high-level view of student skills and career pathways."/><Notice type="error">{error}</Notice>{data&&<><div className="stats-grid"><Stat label="Student accounts" value={data.students} hint="Registered students" icon={UserRound}/><Stat label="Career pathways" value={data.roles} hint="Configured roles" icon={Target}/></div><div className="card skill-card"><h3>Most common student skills</h3>{data.topSkills.length?data.topSkills.map(s=><div className="admin-skill" key={s.skill}><span>{s.skill}</span><div className="progress"><span style={{width:`${Math.min(100,s.count/Math.max(1,data.students)*100)}%`}}/></div><b>{s.count}</b></div>):<p className="muted">No student skills recorded yet.</p>}</div></>}</>;
}

function AppRoutes() {
  return <Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/" element={<Protected><Shell><Dashboard/></Shell></Protected>}/><Route path="/profile" element={<Protected><Shell><Profile/></Shell></Protected>}/><Route path="/resume" element={<Protected><Shell><Resume/></Shell></Protected>}/><Route path="/analysis" element={<Protected><Shell><Analysis/></Shell></Protected>}/><Route path="/opportunities" element={<Protected><Shell><Opportunities/></Shell></Protected>}/><Route path="/admin" element={<Protected admin><Shell><Admin/></Shell></Protected>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
export default function App(){return <AuthProvider><AppRoutes/></AuthProvider>;}
