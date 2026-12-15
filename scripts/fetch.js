/**
 * Fetch REAL public data for the profile. No invented numbers, ever.
 * Sources:
 *  - REST: /users/{u}, /users/{u}/repos, per-repo /languages, /users/{u}/events/public
 *  - HTML: github.com/users/{u}/contributions (calendar levels)
 * Writes data/*.json caches. Uses GITHUB_TOKEN if present (higher rate limit).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.github.com';
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${config.username}-profile-generator`,
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

async function getJson(url, attempt = 0) {
  const res = await fetch(url, { headers });
  if (res.status === 403 && attempt < 3) {
    // Secondary rate limit burst guard — back off and retry.
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    return getJson(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.json();
}

/** Parse contribution calendar HTML into [{date, level, count}]. */
export function parseContributions(html) {
  const days = [];
  const cellRe = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g;
  const countRe = /<tool-tip[^>]*for="contribution-day-component-[^"]*"[^>]*>([^<]+)<\/tool-tip>/g;
  const counts = [...html.matchAll(countRe)].map((m) => {
    const n = m[1].match(/^([\d,]+) contribution/);
    return n ? Number(n[1].replace(/,/g, '')) : 0;
  });
  let i = 0;
  for (const m of html.matchAll(cellRe)) {
    days.push({ date: m[1], level: Number(m[2]), count: counts[i] ?? null });
    i += 1;
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}

/** Current + longest streak from sorted contribution days. */
export function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.level > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  // Today may still be empty; start from yesterday in that case.
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].level === 0) idx -= 1;
  for (; idx >= 0 && days[idx].level > 0; idx -= 1) current += 1;
  const total = days.reduce((s, d) => s + (d.count ?? 0), 0);
  return { current, longest, total };
}

export async function fetchAll() {
  const u = config.username;
  const profile = await getJson(`${API}/users/${u}`);
  const repos = await getJson(`${API}/users/${u}/repos?per_page=100&type=owner&sort=pushed`);
  const own = repos.filter((r) => !r.fork);

  const languages = {};
  for (const repo of own) {
    const langs = await getJson(`${API}/repos/${u}/${repo.name}/languages`);
    for (const [lang, bytes] of Object.entries(langs)) {
      languages[lang] = (languages[lang] || 0) + bytes;
    }
  }

  let lastPush = null;
  try {
    const events = await getJson(`${API}/users/${u}/events/public?per_page=30`);
    lastPush = events.find((e) => e.type === 'PushEvent') || null;
  } catch (err) {
    console.warn(`[fetch] events unavailable: ${err.message}`);
  }

  let contributions = null;
  try {
    const res = await fetch(`https://github.com/users/${u}/contributions`, {
      headers: { 'User-Agent': headers['User-Agent'] },
    });
    if (!res.ok) throw new Error(`contributions -> ${res.status}`);
    const days = parseContributions(await res.text());
    contributions = { days, ...streaks(days) };
  } catch (err) {
    console.warn(`[fetch] contributions unavailable: ${err.message}`);
  }

  const data = {
    fetchedAt: new Date().toISOString(),
    profile: {
      login: profile.login,
      name: profile.name,
      publicRepos: profile.public_repos,
      followers: profile.followers,
      following: profile.following,
      createdAt: profile.created_at,
    },
    totalStars: own.reduce((s, r) => s + r.stargazers_count, 0),
    repos: own.map((r) => ({
      name: r.name,
      description: r.description,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      topics: r.topics || [],
      pushedAt: r.pushed_at,
      htmlUrl: r.html_url,
    })),
    languages,
    lastPush: lastPush
      ? {
          repo: lastPush.repo.name,
          at: lastPush.created_at,
          message: lastPush.payload?.commits?.at(-1)?.message?.split('\n')[0] || null,
        }
      : null,
    contributions,
  };

  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(join(root, 'data', 'profile.json'), JSON.stringify(data, null, 2));
  writeFileSync(join(root, 'data', 'languages.json'), JSON.stringify(languages, null, 2));
  writeFileSync(
    join(root, 'data', 'contributions.json'),
    JSON.stringify(contributions, null, 2),
  );
  return data;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const data = await fetchAll();
  console.log(
    `[fetch] repos=${data.profile.publicRepos} followers=${data.profile.followers} ` +
    `stars=${data.totalStars} contributions=${data.contributions?.total ?? 'n/a'} ` +
    `languages=${Object.keys(data.languages).length}`,
  );
}
