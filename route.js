async function ask(prompt, max = 600) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: max, messages: [{ role: 'user', content: prompt }] }),
  });
  const d = await r.json();
  return d.content.map((c) => c.text || '').join('').replace(/```json|```/g, '').trim();
}

export async function POST(req) {
  const b = await req.json();
  const { mode = 'ideas', interest = 'community', city = 'Jaipur' } = b;
  const ideasFallback = [
    { title: `${interest} meetup in ${city}`, description: 'Casual first meetup at a public cafe. Everyone introduces themselves.' },
    { title: `Beginner session: ${interest}`, description: 'A relaxed event where newcomers try things with no pressure.' },
    { title: `${interest} share and swap`, description: 'Members bring something to show, teach or exchange.' },
  ];
  try {
    if (mode === 'ideas') {
      const t = await ask(`Suggest 3 creative, safe, low-cost first events for a "${interest}" community of students in ${city}, India. Reply ONLY with a JSON array of 3 objects with "title" and "description" (one sentence).`);
      return Response.json({ ideas: t ? JSON.parse(t) : ideasFallback });
    }
    if (mode === 'invite') {
      const t = await ask(`Write a warm, short (3 sentences) invite message for an event titled "${b.title}" for a ${interest} community in ${city}${b.place ? ' at ' + b.place : ''}. Mention beginners are welcome and to meet in a public place. Plain text only.`, 300);
      return Response.json({ text: t || `Join us for "${b.title}"! Everyone is welcome, beginners too. We will meet at a public place${b.place ? ' (' + b.place + ')' : ''}. Come say hi!` });
    }
    if (mode === 'describe') {
      const t = await ask(`Write a friendly 2 sentence description for a community called "${b.name}" about ${interest} in ${city}. Plain text only.`, 200);
      return Response.json({ text: t || `A friendly ${interest} community in ${city} for people who love it, from beginners to experts.` });
    }
    if (mode === 'match') {
      const t = await ask(`A person wrote: "${b.text}". From this list of interest ids pick up to 4 that best match: ${(b.cats || []).join(', ')}. Reply ONLY with a JSON array of ids.`, 150);
      return Response.json({ ids: t ? JSON.parse(t) : [] });
    }
  } catch (e) {}
  return Response.json({ ideas: ideasFallback, ids: [] });
}
