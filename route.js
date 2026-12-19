function templates(interest, city) {
  return [
    { title: `${interest} meetup in ${city}`, description: 'Casual first meetup at a public cafe. Everyone introduces themselves.' },
    { title: `Beginner-friendly ${interest} session`, description: 'A relaxed event where newcomers can try things with no pressure.' },
    { title: `${interest} swap and share`, description: 'Members bring something to share, such as tips, items or recipes.' },
  ];
}

export async function POST(req) {
  const { interest = 'community', city = 'Jaipur' } = await req.json();
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ source: 'template', ideas: templates(interest, city) });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 600,
        messages: [{
          role: 'user',
          content: `Suggest 3 creative, safe, low-cost first events for a "${interest}" community of students in ${city}, India. Reply with ONLY a JSON array of 3 objects, each with "title" and "description" (one sentence).`,
        }],
      }),
    });
    const data = await r.json();
    const text = data.content.map((c) => c.text || '').join('');
    const ideas = JSON.parse(text.replace(/```json|```/g, '').trim());
    return Response.json({ source: 'ai', ideas });
  } catch (e) {
    return Response.json({ source: 'template', ideas: templates(interest, city) });
  }
}
