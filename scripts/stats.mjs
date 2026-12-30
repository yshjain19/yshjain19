import { readFile, writeFile } from 'node:fs/promises'

const user = 'yshjain19'
async function get(path) {
  const headers = { Accept: 'application/vnd.github+json' }
  if (process.env.GH_TOKEN) headers.Authorization = 'Bearer ' + process.env.GH_TOKEN
  const response = await fetch('https://api.github.com/users/' + user + path, { headers })
  if (!response.ok) throw new Error('GitHub returned ' + response.status)
  return response.json()
}

const profile = await get('')
let stars = 0
for (let page = 1; ; page++) {
  const repos = await get('/repos?type=owner&per_page=100&page=' + page)
  for (const repo of repos) {
    if (!repo.private && !repo.fork) stars += repo.stargazers_count
  }
  if (repos.length < 100) break
}

const file = new URL('../assets/terminal.svg', import.meta.url)
let svg = await readFile(file, 'utf8')
const updated = new Date().toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
})
for (const [key, value] of Object.entries({
  updated, repos: profile.public_repos, followers: profile.followers, stars
})) {
  if (key !== 'updated' && !Number.isSafeInteger(value)) throw new Error('Invalid ' + key)
  const pattern = new RegExp('(<text id="' + key + '"[^>]*>)[^<]*')
  if (!pattern.test(svg)) throw new Error('Missing ' + key)
  svg = svg.replace(pattern, (_, tag) => tag + value)
}
await writeFile(file, svg)
