'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Table from '../table.jsx';
const STAGES = ['New', 'Quoted', 'Won', 'Lost'],
  KEY = 'sar-enquiries';
const FIELDS = [
  ['customer', 'Customer'],
  ['contact', 'Contact'],
  ['origin', 'Origin'],
  ['destination', 'Destination'],
  ['volume', 'Expected volume'],
];
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const local = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
export default function Enquiries() {
  const [user, setUser] = useState(null),
    [items, setItems] = useState([]),
    [msg, setMsg] = useState(''),
    [edit, setEdit] = useState(null),
    [stage, setStage] = useState('');
  useEffect(() => {
    if (!supabase) {
      setItems(local());
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      if (!session) setItems([]);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const refresh = async () => {
    const { data, error } = await supabase.from('enquiries').select('*').order('follow_up');
    if (error) setMsg(error.message);
    else setItems(data);
  };
  useEffect(() => {
    if (user) refresh();
  }, [user?.id]);
  async function write(action, row) {
    setMsg('');
    if (!supabase) {
      const next =
        action === 'insert'
          ? [...items, { ...row, id: crypto.randomUUID() }]
          : action === 'delete'
            ? items.filter((i) => i.id !== row.id)
            : items.map((i) => (i.id === row.id ? row : i));
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
        setItems(next);
        return true;
      } catch {
        setMsg('This browser blocked saving.');
        return false;
      }
    }
    const t = supabase.from('enquiries'),
      { error } = await (action === 'insert'
        ? t.insert(row)
        : action === 'delete'
          ? t.delete().eq('id', row.id)
          : t.update(row).eq('id', row.id));
    if (error) {
      setMsg(error.message);
      return false;
    }
    await refresh();
    return true;
  }
  async function signIn(e) {
    e.preventDefault();
    const form = new FormData(e.target),
      creds = { email: form.get('email'), password: form.get('password') };
    const up = e.nativeEvent.submitter.value === 'up';
    const { error } = await supabase.auth[up ? 'signUp' : 'signInWithPassword'](creds);
    setMsg(error ? error.message : '');
  }
  async function save(e) {
    e.preventDefault();
    const form = e.target,
      row = Object.fromEntries(new FormData(form));
    const ok = await write(edit ? 'update' : 'insert', edit ? { ...edit, ...row } : { ...row, stage: 'New' });
    if (ok) {
      setEdit(null);
      form.reset();
    }
  }
  if (supabase && !user)
    return (
      <>
        <h2>Sign in to see your enquiries</h2>
        <form className="row" onSubmit={signIn}>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" minLength={6} required />
          </label>
          <button value="in">Sign in</button>
          <button value="up">Create account</button>
        </form>
        <p role="status">{msg}</p>
      </>
    );
  const t = today(),
    open = (i) => i.stage === 'New' || i.stage === 'Quoted';
  const list = (title, a) => (
    <>
      <h2>
        {title} ({a.length})
      </h2>
      <Table
        head={['Customer', 'Contact', 'Lane', 'Volume', 'Follow up', 'Stage', 'Actions']}
        rows={a.map((i) => [
          i.customer,
          i.contact,
          `${i.mode} ${i.origin} to ${i.destination}`,
          i.volume,
          i.follow_up,
          <select value={i.stage} onChange={(e) => write('update', { ...i, stage: e.target.value })}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>,
          <>
            <button onClick={() => setEdit(i)}>Edit</button>{' '}
            <button onClick={() => window.confirm('Delete this enquiry?') && write('delete', i)}>
              Delete
            </button>
          </>,
        ])}
      />
    </>
  );
  return (
    <>
      {supabase ? (
        <p>
          {user.email} <button onClick={() => supabase.auth.signOut()}>Sign out</button>
        </p>
      ) : (
        <p className="mute">Demo mode: saved in this browser only.</p>
      )}
      <h2>{edit ? 'Edit enquiry' : 'Add an enquiry'}</h2>
      <form className="row" key={edit?.id || 'new'} onSubmit={save}>
        {FIELDS.map(([n, l]) => (
          <label key={n}>
            {l}
            <input name={n} defaultValue={edit?.[n]} required />
          </label>
        ))}
        <label>
          Mode
          <select name="mode" defaultValue={edit?.mode}>
            <option>Sea</option>
            <option>Air</option>
          </select>
        </label>
        <label>
          Follow-up date
          <input name="follow_up" type="date" defaultValue={edit?.follow_up} required />
        </label>
        <button>{edit ? 'Save changes' : 'Add enquiry'}</button>
        {edit && (
          <button type="button" onClick={() => setEdit(null)}>
            Cancel
          </button>
        )}
      </form>
      <p className="bad" role="status">
        {msg}
      </p>
      {list(
        'Overdue',
        items.filter((i) => open(i) && i.follow_up < t),
      )}
      {list(
        'Due today',
        items.filter((i) => open(i) && i.follow_up === t),
      )}
      <div className="row">
        {STAGES.map((s) => (
          <button key={s} aria-pressed={stage === s} onClick={() => setStage(stage === s ? '' : s)}>
            {s}: {items.filter((i) => i.stage === s).length}
          </button>
        ))}
      </div>
      {list(
        stage || 'All enquiries',
        items.filter((i) => !stage || i.stage === stage),
      )}
    </>
  );
}
