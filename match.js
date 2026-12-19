import { CATEGORIES, GROUPS } from './data';

// Turns free text like "I love baking sourdough and horses" into category ids, best match first.
export function extractInterests(text) {
  const t = text.toLowerCase();
  return CATEGORIES.map((c) => ({ id: c.id, score: c.keywords.filter((k) => t.includes(k)).length }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((c) => c.id);
}

// local = same city; elsewhere = other cities or online (fallback for rare interests).
export function findGroups(interests, city) {
  const hits = GROUPS.filter((g) => interests.includes(g.cat));
  return {
    local: hits.filter((g) => g.city === city),
    elsewhere: hits.filter((g) => g.city !== city),
  };
}
