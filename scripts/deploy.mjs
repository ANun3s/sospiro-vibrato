// Publica dist/ no ramo gh-pages (GitHub Pages) sem mexer nos ficheiros de trabalho.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'))
const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, 'index') }
const git = (...a) => execFileSync('git', ['-c', 'core.autocrlf=false', ...a], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
fs.writeFileSync('dist/.nojekyll', '')
git('--work-tree=dist', 'add', '-A', '-f', '.')
const tree = git('write-tree')
const parent = git('ls-remote', 'origin', 'refs/heads/gh-pages').split(/\s/)[0]
if (parent) git('fetch', '-q', 'origin', 'gh-pages')
const commit = git('commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', `Deploy ${git('rev-parse', '--short', 'HEAD')}`)
git('push', 'origin', `${commit}:refs/heads/gh-pages`)
fs.rmSync(tmp, { recursive: true, force: true })
console.log('publicado no ramo gh-pages:', commit.slice(0, 7))
