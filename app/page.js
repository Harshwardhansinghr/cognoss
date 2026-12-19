'use client';
import { useEffect, useMemo, useState } from 'react';

const RAW = `Sports & Fitness|🏃|Running:run,jog,marathon;Cycling:cycl,bike;Yoga:yoga,meditat;Gym & Lifting:gym,lift,workout;Badminton:badminton;Cricket:cricket;Football:football,soccer;Basketball:basketball;Swimming:swim;Trekking & Hiking:trek,hik,mountain;Horse Riding:horse,equestrian,polo;Martial Arts:karate,judo,boxing,martial;Table Tennis:table tennis,ping pong;Skating:skat
Food & Drink|🍳|Cooking:cook,recipe,chef;Baking:bak,sourdough,cake;Street Food Trails:street food,foodie;Coffee & Tea:coffee,tea;Vegan Living:vegan;Mocktails & Mixology:cocktail,mocktail
Arts & Creativity|🎨|Painting:paint,canvas;Sketching:sketch,draw;Photography:photo,camera;Pottery & Crafts:pottery,craft,clay,diy;Calligraphy:calligraph;Block Printing & Textiles:block print,textile;Filmmaking:film,cinema,video edit;Fashion & Design:fashion,design
Music & Performance|🎸|Guitar & Bands:guitar,band;Singing:sing,vocal;Indian Classical Music:classical,tabla,sitar,raga;Dance:dance,bhangra,kathak;Theatre:theatre,drama,acting;Stand-up & Open Mic:stand-up,comedy,open mic;DJing & Production:dj,electronic
Books & Learning|📚|Readers:book,read,novel;Writing & Poetry:writing,poetry,poem,blog;Language Exchange:language,french,german,japanese,spanish;Debate & Public Speaking:debate,speaking;History & Heritage:history,heritage,museum;Philosophy:philosoph
Tech & Science|💻|Coding:code,coding,programming;AI & Machine Learning:ai,machine learning;Robotics & Electronics:robot,arduino,electronic;Astronomy:astronom,star,telescope;Startups:startup,entrepreneur;Gaming & Esports:gam,esport;Cybersecurity:hack,security
Games & Mind|♟️|Chess:chess;Board Games:board game;Quizzing:quiz,trivia;Puzzles & Rubik's Cube:puzzle,rubik
Outdoors & Nature|🌿|Gardening:garden,plant;Birdwatching:bird;Camping:camp;Wildlife & Safari:wildlife,safari;Environment & Cleanups:environment,clean,sustain
Wheels & Machines|🏍️|Bike Riders:motorcycle,royal enfield;Cars & Motorsport:car,motorsport,racing;Drones & RC:drone,rc
Social Good & Wellness|🤝|Volunteering:volunteer,ngo;Mental Wellness:mental,mindful,wellness;Pets & Animals:pet,dog,cat
Career & Money|💼|Investing:invest,stock,finance;Career Growth:career,interview,resume;Freelancing:freelanc`;

const CITIES = ['Jaipur', 'Delhi', 'Mumbai', 'Bengaluru', 'Online'];
const LEVELS = ['Beginner friendly', 'All levels', 'Competitive'];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

const DOMAINS = RAW.split('\n').map((l) => {
  const [name, emoji, c] = l.split('|');
  return { name, emoji, cats: c.split(';').map((x) => { const [n, k] = x.split(':'); return { id: slug(n), name: n, emoji, domain: name, kw: k.split(',') }; }) };
});
const CATS = DOMAINS.flatMap((d) => d.cats);
const PROB = { Jaipur: 55, Delhi: 70, Mumbai: 70, Bengaluru: 70, Online: 100 };
const SEED = CATS.flatMap((c) => CITIES.filter((city) => hash(c.id + city) % 100 < PROB[city]).map((city) => ({
  id: c.id + '_' + slug(city), cat: c.id, name: `${city} ${c.name} Circle`, city,
  members: 8 + (hash(c.name + city) % 90), level: LEVELS[hash(c.id + city + 'l') % 3],
})));

function matchText(text) {
  const t = text.toLowerCase(), w = t.split(/[^a-z0-9]+/).filter(Boolean);
  return CATS.map((c) => ({ id: c.id, s: c.kw.filter((k) => (k.length <= 3 ? w.includes(k) : k.includes(' ') ? t.includes(k) : w.some((x) => x.startsWith(k)))).length }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.id);
}

const api = async (body) => {
  try {
    const r = await fetch('/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return await r.json();
  } catch { return {}; }
};

function useStore(key, init) {
  const [v, setV] = useState(init);
  useEffect(() => { try { const s = localStorage.getItem(key); if (s) setV(JSON.parse(s)); } catch {} }, []);
  const set = (x) => { setV(x); try { localStorage.setItem(key, JSON.stringify(x)); } catch {} };
  return [v, set];
}

export default function Home() {
  const [tab, setTab] = useState('discover');
  const [city, setCity] = useState('Jaipur');
  const [text, setText] = useState('');
  const [ids, setIds] = useState(null);
  const [busy, setBusy] = useState('');
  const [dom, setDom] = useState('All');
  const [lvl, setLvl] = useState('Any');
  const [q, setQ] = useState('');
  const [joined, setJoined] = useStore('joined', []);
  const [custom, setCustom] = useStore('custom', []);
  const [events, setEvents] = useStore('events', []);
  const [going, setGoing] = useStore('going', []);
  const [posts, setPosts] = useStore('posts', {});
  const [name, setName] = useStore('name', '');
  const [open, setOpen] = useState(null);
  const [post, setPost] = useState('');
  const [ev, setEv] = useState({ gid: '', title: '', date: '', time: '', place: '', desc: '' });
  const [ideas, setIdeas] = useState([]);
  const [cross, setCross] = useState([]);
  const [cg, setCg] = useState({ cat: CATS[0].id, gname: '', name: '', city: 'Jaipur', level: 'All levels', desc: '' });

  const all = useMemo(() => [...custom, ...SEED], [custom]);
  const gen = (g) => g.gname || CATS.find((c) => c.id === g.cat)?.name || 'Community';
  const emo = (g) => CATS.find((c) => c.id === g.cat)?.emoji || '✨';
  const toggle = (id) => setJoined(joined.includes(id) ? joined.filter((x) => x !== id) : [...joined, id]);
  const mine = all.filter((g) => joined.includes(g.id));

  const shown = useMemo(() => {
    let l = all;
    if (ids) l = l.filter((g) => ids.includes(g.cat));
    else {
      if (dom !== 'All') l = l.filter((g) => CATS.find((c) => c.id === g.cat)?.domain === dom);
      if (q) l = l.filter((g) => (g.name + ' ' + gen(g)).toLowerCase().includes(q.toLowerCase()));
    }
    if (lvl !== 'Any') l = l.filter((g) => g.level === lvl);
    const rank = (g) => (g.city === city ? 0 : g.city === 'Online' ? 1 : 2);
    return [...l].sort((a, b) => rank(a) - rank(b) || b.members - a.members);
  }, [all, ids, dom, q, lvl, city]);
  const here = shown.filter((g) => g.city === city).length;

  const recs = useMemo(() => {
    const doms = new Set(mine.map((g) => CATS.find((c) => c.id === g.cat)?.domain));
    return all.filter((g) => !joined.includes(g.id) && (g.city === city || g.city === 'Online') && doms.has(CATS.find((c) => c.id === g.cat)?.domain)).slice(0, 4);
  }, [all, joined, city]);

  async function find() {
    if (!text.trim()) return;
    setBusy('find');
    const r = await api({ mode: 'match', text, cats: CATS.map((c) => c.id) });
    const ai = (r.ids || []).filter((i) => CATS.some((c) => c.id === i));
    setIds([...new Set([...ai, ...matchText(text)])]);
    setBusy('');
  }
  async function getIdeas() {
    const g = all.find((x) => x.id === ev.gid);
    if (!g) return alert('Join a community and select it first.');
    setBusy('ideas');
    const r = await api({ mode: 'ideas', interest: gen(g), city: g.city });
    setIdeas(r.ideas || []);
    setBusy('');
  }
  async function writeInvite() {
    const g = all.find((x) => x.id === ev.gid);
    if (!g || !ev.title) return alert('Select a community and add a title first.');
    setBusy('inv');
    const r = await api({ mode: 'invite', interest: gen(g), city: g.city, title: ev.title, place: ev.place });
    setEv({ ...ev, desc: r.text || '' });
    setBusy('');
  }
  function addEvent() {
    if (!ev.gid || !ev.title) return;
    setEvents([{ ...ev, id: Date.now(), by: name || 'You' }, ...events]);
    setEv({ gid: ev.gid, title: '', date: '', time: '', place: '', desc: '' });
    setIdeas([]);
  }
  function addPost() {
    if (!post.trim() || !open) return;
    setPosts({ ...posts, [open]: [{ t: post, by: name || 'Member', at: new Date().toLocaleDateString() }, ...(posts[open] || [])] });
    setPost('');
  }
  async function makeDesc() {
    if (!cg.name.trim()) return alert('Add a community name first.');
    setBusy('desc');
    const r = await api({ mode: 'describe', name: cg.name, interest: cg.gname || CATS.find((c) => c.id === cg.cat)?.name, city: cg.city });
    setCg({ ...cg, desc: r.text || '' });
    setBusy('');
  }
  function createGroup() {
    if (!cg.name.trim()) return;
    const g = { id: 'c' + Date.now(), cat: cg.cat, gname: cg.cat === 'other' ? cg.gname.trim() || 'Other' : undefined, name: cg.name, city: cg.city, level: cg.level, desc: cg.desc, members: 1 };
    setCustom([g, ...custom]);
    setJoined([...joined, g.id]);
    setCg({ ...cg, name: '', gname: '', desc: '' });
    setTab('circle');
  }
  async function crossIdeas() {
    const names = [...new Set(mine.map(gen))].slice(0, 2);
    setBusy('cross');
    const r = await api({ mode: 'ideas', interest: names.join(' + '), city });
    setCross(r.ideas || []);
    setBusy('');
  }

  const Card = ({ g }) => (
    <div className="card grp">
      <strong>{emo(g)} {g.name}</strong>
      <div style={{ margin: '6px 0' }}>
        <span className="tag">{gen(g)}</span><span className="tag">{g.city}</span><span className="tag">{g.level}</span><span className="tag">{g.members} members</span>
      </div>
      {g.desc && <div className="muted">{g.desc}</div>}
      <div className="row" style={{ marginTop: 8 }}>
        <button className={joined.includes(g.id) ? 'alt' : ''} onClick={() => toggle(g.id)}>{joined.includes(g.id) ? 'Joined' : 'Join'}</button>
        <button className="alt" onClick={() => setOpen(open === g.id ? null : g.id)}>{open === g.id ? 'Close' : 'Open board'}</button>
      </div>
      {open === g.id && (
        <div style={{ marginTop: 10 }}>
          <input placeholder="Say hi or ask something..." value={post} onChange={(e) => setPost(e.target.value)} />
          <button onClick={addPost}>Post</button>
          {(posts[g.id] || []).map((p, i) => <div key={i} className="note" style={{ background: '#f1f0ea', color: '#1f1f1f' }}><strong>{p.by}</strong> · {p.at}<div>{p.t}</div></div>)}
          {!(posts[g.id] || []).length && <p className="muted">No posts yet. Start the conversation!</p>}
        </div>
      )}
    </div>
  );

  const sortedEvents = [...events].sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));

  return (
    <main>
      <h1>Circle</h1>
      <p className="sub">Any interest. Your city. Find your people.</p>
      <div className="row"><input style={{ maxWidth: 260 }} placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <select style={{ maxWidth: 200 }} value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div className="tabs">
        {[['discover', 'Discover'], ['events', 'Events'], ['circle', `My Circle (${mine.length})`], ['create', 'Start a community']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'discover' && (<>
        <div className="card">
          <label>Tell us what you love, in your own words (AI understands any interest)</label>
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. I bake sourdough, love old forts and want to try horse riding" />
          <div className="row"><button onClick={find} disabled={busy === 'find'}>{busy === 'find' ? 'Matching...' : 'Find my people'}</button>
            {ids && <button className="alt" onClick={() => { setIds(null); setText(''); }}>Clear</button>}</div>
        </div>
        {!ids && (<>
          <input placeholder="Search any genre, e.g. pottery, chess, drones..." value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="chips">{['All', ...DOMAINS.map((d) => d.name)].map((d) => <button key={d} className={dom === d ? 'on' : ''} onClick={() => setDom(d)}>{d}</button>)}</div>
        </>)}
        <select style={{ maxWidth: 220 }} value={lvl} onChange={(e) => setLvl(e.target.value)}>{['Any', ...LEVELS].map((l) => <option key={l}>{l}</option>)}</select>
        {ids && ids.length === 0 && <div className="note">We could not spot a genre. Try different words, or start a new community for it in the last tab.</div>}
        {(!ids || ids.length > 0) && here === 0 && <div className="note">No community in {city} for this yet. Showing nearby cities and online groups. Be the first organiser and start one!</div>}
        <p className="muted">{shown.length} communities found across {CATS.length} genres</p>
        <div className="grid">{shown.slice(0, 40).map((g) => <Card key={g.id} g={g} />)}</div>
      </>)}

      {tab === 'events' && (<>
        <h2>Organise an event</h2>
        <div className="card">
          <select value={ev.gid} onChange={(e) => setEv({ ...ev, gid: e.target.value })}>
            <option value="">Select one of your joined communities</option>
            {mine.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <button className="alt" onClick={getIdeas} disabled={busy === 'ideas'}>{busy === 'ideas' ? 'Thinking...' : 'AI: suggest event ideas'}</button>
          {ideas.map((i, k) => <div key={k} className="idea" onClick={() => setEv({ ...ev, title: i.title, desc: i.description })}><strong>{i.title}</strong><div>{i.description}</div></div>)}
          <input placeholder="Event title" value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} />
          <div className="row"><input style={{ flex: 1 }} type="date" value={ev.date} onChange={(e) => setEv({ ...ev, date: e.target.value })} /><input style={{ flex: 1 }} type="time" value={ev.time} onChange={(e) => setEv({ ...ev, time: e.target.value })} /></div>
          <input placeholder="Public place, e.g. a cafe or park" value={ev.place} onChange={(e) => setEv({ ...ev, place: e.target.value })} />
          <textarea rows={3} placeholder="Description" value={ev.desc} onChange={(e) => setEv({ ...ev, desc: e.target.value })} />
          <div className="row"><button className="alt" onClick={writeInvite} disabled={busy === 'inv'}>{busy === 'inv' ? 'Writing...' : 'AI: write invite'}</button><button onClick={addEvent}>Create event</button></div>
          <p className="safe">Safety tip: for first meetups choose a public place, tell a friend, and go in daylight if possible.</p>
        </div>
        <h2>Upcoming events</h2>
        {!sortedEvents.length && <p className="muted">No events yet. Create the first one above.</p>}
        {sortedEvents.map((e) => {
          const g = all.find((x) => x.id === e.gid); const on = going.includes(e.id);
          return (<div key={e.id} className="card"><strong>{e.title}</strong>
            <div className="muted">{g?.name} · {e.date || 'date TBD'} {e.time} · {e.place || 'place TBD'} · by {e.by}</div>
            {e.desc && <div style={{ margin: '6px 0' }}>{e.desc}</div>}
            <button className={on ? 'alt' : ''} onClick={() => setGoing(on ? going.filter((x) => x !== e.id) : [...going, e.id])}>{on ? "You're going" : "I'm going"}</button></div>);
        })}
      </>)}

      {tab === 'circle' && (<>
        <h2>Your communities</h2>
        {!mine.length && <p className="muted">You haven't joined anything yet. Go to Discover to find your people.</p>}
        <div className="grid">{mine.map((g) => <Card key={g.id} g={g} />)}</div>
        {new Set(mine.map(gen)).size >= 2 && (
          <div className="card"><strong>Mix your interests</strong>
            <p className="muted">AI can suggest an event that combines two of your communities.</p>
            <button onClick={crossIdeas} disabled={busy === 'cross'}>{busy === 'cross' ? 'Thinking...' : 'Suggest a combined event'}</button>
            {cross.map((i, k) => <div key={k} className="idea"><strong>{i.title}</strong><div>{i.description}</div></div>)}</div>
        )}
        {recs.length > 0 && (<><h2>You might also like</h2><div className="grid">{recs.map((g) => <Card key={g.id} g={g} />)}</div></>)}
      </>)}

      {tab === 'create' && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Start a community for any genre</h2>
          <select value={cg.cat} onChange={(e) => setCg({ ...cg, cat: e.target.value })}>
            {DOMAINS.map((d) => <optgroup key={d.name} label={d.name}>{d.cats.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</optgroup>)}
            <option value="other">✨ Other (type your own genre)</option>
          </select>
          {cg.cat === 'other' && <input placeholder="Your genre, e.g. Falconry, Origami, Ham radio" value={cg.gname} onChange={(e) => setCg({ ...cg, gname: e.target.value })} />}
          <input placeholder="Community name" value={cg.name} onChange={(e) => setCg({ ...cg, name: e.target.value })} />
          <div className="row"><select style={{ flex: 1 }} value={cg.city} onChange={(e) => setCg({ ...cg, city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
            <select style={{ flex: 1 }} value={cg.level} onChange={(e) => setCg({ ...cg, level: e.target.value })}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
          <textarea rows={2} placeholder="Description" value={cg.desc} onChange={(e) => setCg({ ...cg, desc: e.target.value })} />
          <div className="row"><button className="alt" onClick={makeDesc} disabled={busy === 'desc'}>{busy === 'desc' ? 'Writing...' : 'AI: write description'}</button><button onClick={createGroup}>Create community</button></div>
        </div>
      )}
    </main>
  );
}
