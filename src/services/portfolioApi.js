// Public data shown on the portfolio: GitHub repositories and dev.to articles.

async function getJson(url, source) {
  const res = await fetch(url)
  if (!res.ok) {
    const reason = res.status === 403 ? 'rate limit reached, try again in a few minutes' : `HTTP ${res.status}`
    throw new Error(`${source} did not respond (${reason}).`)
  }
  return res.json()
}

/** The user's most-starred public repositories, most recently updated first among equals. */
export async function fetchTopRepos(username, count) {
  const repos = await getJson(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`, 'GitHub')
  return repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, count)
}

/** The user's dev.to articles with the most reactions. */
export async function fetchTopPosts(username, count) {
  const posts = await getJson(`https://dev.to/api/articles?username=${encodeURIComponent(username)}`, 'dev.to')
  return posts.sort((a, b) => b.public_reactions_count - a.public_reactions_count).slice(0, count)
}
