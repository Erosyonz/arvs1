#!/usr/bin/env node
import fs from 'fs'
import path from 'path'

const INDEX = path.resolve(process.cwd(), 'index.html')
if (!fs.existsSync(INDEX)) {
  console.error('index.html not found at', INDEX)
  process.exit(1)
}

let html = fs.readFileSync(INDEX, 'utf8')
const placeholder = '%%RENDER_URL%%'
if (!html.includes(placeholder)) {
  console.log('No render URL placeholder found in index.html — nothing to do.')
  process.exit(0)
}

// Common env vars that may contain the public URL on Render or other platforms
const candidates = [
  process.env.RENDER_EXTERNAL_URL,
  process.env.RENDER_URL,
  process.env.DEPLOYMENT_URL,
  process.env.DEPLOY_URL,
  process.env.VITE_RENDER_URL,
  process.env.PUBLIC_URL,
  process.env.SITE_URL,
  process.env.URL,
].filter(Boolean)

let renderUrl = candidates[0]
if (!renderUrl) {
  // fallback default — user should set their real Render URL in CI or env
  renderUrl = 'https://my-project.onrender.com'
  console.warn('Warning: No Render URL env var found. Using fallback:', renderUrl)
}

// normalize (no trailing slash)
renderUrl = renderUrl.replace(/\/$/, '')

html = html.replaceAll(placeholder, renderUrl)
fs.writeFileSync(INDEX, html, 'utf8')
console.log('Injected Render URL into index.html:', renderUrl)
