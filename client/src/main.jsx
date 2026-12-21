import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
const api = (path, opts = {}) => fetch(path, { ...opts,
  headers: { 'Content-Type': 'application/json',
    Authorization: 'Bearer ' + localStorage.getItem('token') } }).then(r => r.json());

const S={page:{fontFamily:'system-ui,sans-serif',background:'#f4f2ee',minHeight:'100vh',margin:0,padding:'4rem 1.2rem',boxSizing:'border-box'},card:{maxWidth:420,margin:'0 auto',background:'#fff',border:'1px solid #e3e0d8',borderRadius:20,padding:'2.2rem',boxShadow:'0 20px 50px rgba(0,0,0,.07)'},h:{fontSize:'2.6rem',letterSpacing:'-0.04em',margin:'0 0 .4rem'},sub:{color:'#666',margin:'0 0 1.6rem'},in:{display:'block',width:'100%',boxSizing:'border-box',margin:'0 0 .8rem',padding:'13px 15px',border:'1px solid #d8d5cc',borderRadius:12,fontSize:15},btn:{background:'#111',color:'#fff',border:0,padding:'13px 22px',borderRadius:12,fontWeight:700,cursor:'pointer'},btn2:{background:'#fff',color:'#111',border:'1px solid #111',padding:'12px 22px',borderRadius:12,fontWeight:700,cursor:'pointer',marginLeft:8}};
document.body.style.margin=0;
function App() {
  const [user, setUser] = useState(localStorage.getItem('name'));
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => api('/api/tasks').then(d => Array.isArray(d) && setTasks(d));
  useEffect(() => { if (user) load(); }, [user]);

  async function auth(mode) {
    const d = await api('/api/auth/' + mode,
      { method: 'POST', body: JSON.stringify(form) });
    if (d.token) { localStorage.setItem('token', d.token);
      localStorage.setItem('name', d.name); setUser(d.name); }
    else setMsg(d.message);
  }
  async function add(e) { e.preventDefault();
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) });
    setTitle(''); load(); }
  const cycle = async t => { const next = { todo: 'doing', doing: 'done', done: 'todo' };
    await api('/api/tasks/' + t._id, { method: 'PUT',
      body: JSON.stringify({ status: next[t.status] }) }); load(); };
  const del = async id => { await api('/api/tasks/' + id, { method: 'DELETE' }); load(); };

  if (!user) return (<main style={S.page}><div style={S.card}>
    <h1 style={S.h}>TaskFlow</h1><p style={S.sub}>Full-stack task manager. Register, login, get things done.</p><p style={{color:'#c0392b'}}>{msg}</p>
    <input placeholder="Name (register only)" onChange={e=>setForm({...form,name:e.target.value})} style={S.in}/>
    <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})} style={S.in}/>
    <input type="password" placeholder="Password" onChange={e=>setForm({...form,password:e.target.value})} style={S.in}/>
    <button style={S.btn} onClick={()=>auth('login')}>Login</button>
    <button style={S.btn2} onClick={()=>auth('register')}>Register</button></div></main>);

  return (<main style={S.page}><div style={{...S.card,maxWidth:640}}>
    <h1>Hi {user}</h1>
    <form onSubmit={add}><input value={title} onChange={e=>setTitle(e.target.value)}
      placeholder="New task" required style={{padding:10,width:'70%'}}/> <button>Add</button></form>
    {tasks.map(t => <div key={t._id} style={{display:'flex',gap:12,padding:'10px 0',borderBottom:'1px solid #ddd'}}>
      <button onClick={()=>cycle(t)}>{t.status}</button>
      <span style={{flex:1,textDecoration:t.status==='done'?'line-through':'none'}}>{t.title}</span>
      <span>{t.priority}</span><button onClick={()=>del(t._id)}>Delete</button></div>)}
    <p><button style={S.btn2} onClick={()=>{localStorage.clear();setUser(null);}}>Logout</button></p></div></main>);
}
createRoot(document.getElementById('root')).render(<App />);
