import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
const api = (path, opts = {}) => fetch(path, { ...opts,
  headers: { 'Content-Type': 'application/json',
    Authorization: 'Bearer ' + localStorage.getItem('token') } }).then(r => r.json());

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

  if (!user) return (<main style={{fontFamily:'system-ui',maxWidth:380,margin:'4rem auto',padding:20}}>
    <h1>TaskFlow</h1><p>{msg}</p>
    <input placeholder="Name (register only)" onChange={e=>setForm({...form,name:e.target.value})} style={{display:'block',width:'100%',margin:8,padding:10}}/>
    <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})} style={{display:'block',width:'100%',margin:8,padding:10}}/>
    <input type="password" placeholder="Password" onChange={e=>setForm({...form,password:e.target.value})} style={{display:'block',width:'100%',margin:8,padding:10}}/>
    <button onClick={()=>auth('login')}>Login</button>{' '}
    <button onClick={()=>auth('register')}>Register</button></main>);

  return (<main style={{fontFamily:'system-ui',maxWidth:640,margin:'3rem auto',padding:20}}>
    <h1>Hi {user}</h1>
    <form onSubmit={add}><input value={title} onChange={e=>setTitle(e.target.value)}
      placeholder="New task" required style={{padding:10,width:'70%'}}/> <button>Add</button></form>
    {tasks.map(t => <div key={t._id} style={{display:'flex',gap:12,padding:'10px 0',borderBottom:'1px solid #ddd'}}>
      <button onClick={()=>cycle(t)}>{t.status}</button>
      <span style={{flex:1,textDecoration:t.status==='done'?'line-through':'none'}}>{t.title}</span>
      <span>{t.priority}</span><button onClick={()=>del(t._id)}>Delete</button></div>)}
    <p><button onClick={()=>{localStorage.clear();setUser(null);}}>Logout</button></p></main>);
}
createRoot(document.getElementById('root')).render(<App />);
