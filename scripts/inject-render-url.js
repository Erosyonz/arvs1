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

// Replace placeholder if present, otherwise replace known fallback or any onrender URL
if (html.includes(placeholder)) {
  html = html.replaceAll(placeholder, renderUrl)
} else {
  // replace our default fallback string if present
  html = html.replaceAll('https://my-project.onrender.com', renderUrl)
  // also replace any previous onrender.com occurrences
  html = html.replace(/https:\/\/[^\s"']+onrender\.com/gi, renderUrl)
}

fs.writeFileSync(INDEX, html, 'utf8')
console.log('Injected Render URL into index.html:', renderUrl)
