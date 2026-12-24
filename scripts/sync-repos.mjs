import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const username = "gugakatsi";
const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "gugakatsi-portfolio",
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers, signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
  return response.json();
}

const profile = await api(`/users/${username}`);
const repos = [];
for (let page = 1; ; page++) {
  const batch = await api(`/users/${username}/repos?per_page=100&sort=updated&page=${page}`);
  if (!Array.isArray(batch)) throw new Error("Unexpected repository response");
  repos.push(...batch);
  if (batch.length < 100) break;
}
const snapshot = {
  refreshedAt: new Date().toISOString(),
  profile: {
    login: profile.login, name: profile.name, bio: profile.bio,
    url: profile.html_url,
  },
  repos: repos
    .filter(repo => repo.private === false && repo.owner?.login?.toLowerCase() === username.toLowerCase())
    .filter(repo => ![username, `${username}.github.io`].includes(repo.name.toLowerCase()))
    .map(repo => ({
      name: repo.name, url: repo.html_url, description: repo.description,
      language: repo.language, stars: repo.stargazers_count,
      fork: repo.fork, archived: repo.archived,
      updated: repo.updated_at, pushed: repo.pushed_at,
    })),
};
if (!snapshot.repos.length) throw new Error("No repositories returned; refusing to overwrite the snapshot");
await writeFile(fileURLToPath(new URL("../repo-data.js", import.meta.url)),
  "window.PORTFOLIO_DATA = " + JSON.stringify(snapshot, null, 2) + ";\n");
console.log(`Updated snapshot: ${snapshot.repos.length} public repositories`);
