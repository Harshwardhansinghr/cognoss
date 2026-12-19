'use client';
import { useEffect, useState } from 'react';
import { CATEGORIES, CITIES, GROUPS } from '../lib/data';
import { extractInterests, findGroups } from '../lib/match';

const catOf = (id) => CATEGORIES.find((c) => c.id === id);

export default function Home() {
  const [text, setText] = useState('');
  const [city, setCity] = useState('Jaipur');
  const [result, setResult] = useState(null);
  const [joined, setJoined] = useState([]);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ groupId: '', title: '', date: '', place: '' });
  const [ideas, setIdeas] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setJoined(JSON.parse(localStorage.getItem('joined') || '[]'));
      setEvents(JSON.parse(localStorage.getItem('events') || '[]'));
    } catch {}
  }, []);

  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  function find() {
    const interests = extractInterests(text);
    setResult({ interests, ...findGroups(interests, city) });
  }

  function toggleJoin(id) {
    const next = joined.includes(id) ? joined.filter((j) => j !== id) : [...joined, id];
    setJoined(next);
    save('joined', next);
  }

  async function suggest() {
    const group = GROUPS.find((g) => g.id === form.groupId);
    if (!group) return alert('Join a group and select it first.');
    setBusy(true);
    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interest: catOf(group.cat).name, city: group.city }),
      });
      const data = await res.json();
      setIdeas(data.ideas || []);
    } catch {
      setIdeas([]);
    }
    setBusy(false);
  }

  function createEvent() {
    if (!form.groupId || !form.title) return;
    const next = [{ ...form, id: Date.now() }, ...events];
    setEvents(next);
    save('events', next);
    setForm({ groupId: form.groupId, title: '', date: '', place: '' });
    setIdeas([]);
  }

  const GroupCard = ({ g }) => (
    <div className="card row">
      <div>
        <strong>{catOf(g.cat).emoji} {g.name}</strong>
        <div><span className="tag">{g.city}</span> <span className="tag">{g.members} members</span></div>
      </div>
      <button className={joined.includes(g.id) ? 'alt' : ''} onClick={() => toggleJoin(g.id)}>
        {joined.includes(g.id) ? 'Joined' : 'Join'}
      </button>
    </div>
  );

  return (
    <main>
      <h1>Circle</h1>
      <p className="sub">Any interest. Your city. Find your people.</p>

      <div className="card">
        <label>Tell us what you love, in your own words</label>
        <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="e.g. I love baking sourdough and I want to start horse riding" />
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          {CITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button onClick={find}>Find my people</button>
      </div>

      {result && (
        <section>
          {result.interests.length === 0 ? (
            <p className="note">We could not spot an interest. Try words like books, cooking, running or horses.</p>
          ) : (
            <>
              <h2>In {city}</h2>
              {result.local.length === 0 && (
                <p className="note">No one in {city} yet for this interest. Be the first organiser, or try the options below.</p>
              )}
              {result.local.map((g) => <GroupCard key={g.id} g={g} />)}
              {result.elsewhere.length > 0 && <h2>Nearby cities and online</h2>}
              {result.elsewhere.map((g) => <GroupCard key={g.id} g={g} />)}
            </>
          )}
        </section>
      )}

      <h2>Organise an event</h2>
      <div className="card">
        <select value={form.groupId} onChange={(e) => setForm({ ...form, groupId: e.target.value })}>
          <option value="">Select one of your joined groups</option>
          {GROUPS.filter((g) => joined.includes(g.id)).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <button className="alt" onClick={suggest} disabled={busy}>{busy ? 'Thinking...' : 'Suggest event ideas'}</button>
        {ideas.map((i, k) => (
          <div key={k} className="idea" onClick={() => setForm({ ...form, title: i.title })}>
            <strong>{i.title}</strong><div>{i.description}</div>
          </div>
        ))}
        <input placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input placeholder="Public place, e.g. a cafe or park" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
        <button onClick={createEvent}>Create event</button>
      </div>

      {events.length > 0 && <h2>Your events</h2>}
      {events.map((e) => (
        <div key={e.id} className="card">
          <strong>{e.title}</strong>
          <div>{GROUPS.find((g) => g.id === e.groupId)?.name} · {e.date || 'date TBD'} · {e.place || 'place TBD'}</div>
        </div>
      ))}
    </main>
  );
}
