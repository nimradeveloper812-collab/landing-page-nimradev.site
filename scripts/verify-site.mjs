// Run from the repository root with Node 20+. Offline by default.
import assert from 'node:assert/strict'
import {readFileSync, readdirSync, existsSync} from 'node:fs'

const text = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const root = 'https://nimradev.site/'
const pageList = readdirSync('.').filter(file =>
  file.endsWith('.html') && !file.startsWith('google') && file !== '404.html')
const pageUrl = file => new URL(file === 'index.html' ? '' : file, root).href
const map = [...text('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
assert.deepEqual(map.sort(), pageList.map(pageUrl).sort(), 'Sitemap differs from published pages')
assert.match(text('404.html'), /content="noindex"/)
const publisher = text('ads.txt').match(/^google\.com,\s*(pub-\d{16}),\s*DIRECT,\s*f08c47fec0942fa0\s*$/)?.[1]
assert(publisher, 'Check the publisher record in ads.txt')
const pages = new Map(pageList.map(file => [file,text(file)]))
const titles = new Set()
const linked = new Map()
for (const [file, html] of pages) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim()
  assert(title && !titles.has(title), file + ': missing or duplicate title')
  titles.add(title)
  assert(html.includes('rel="canonical" href="' + pageUrl(file) + '"'), file + ': canonical')
  assert(html.includes('name="google-adsense-account" content="ca-' + publisher + '"'), file + ': publisher')
  assert.equal((html.match(/<h1\b/g) || []).length, 1, file + ': heading')
  const anchors = [...html.matchAll(/\sid="([^"]*)"/g)].map(m => m[1])
  assert.equal(anchors.length,new Set(anchors).size,file + ': duplicate ID')
  const targets = new Set()
  for (const [,value] of html.matchAll(/<(?:a|link|script|img)\s[^>]*?\b(?:href|src)="([^"]*)"/gi)) {
    const dest = new URL(value,pageUrl(file))
    if (dest.origin !== new URL(root).origin) continue
    const target = dest.pathname.slice(1) || 'index.html'
    assert(existsSync(target),file + ': missing ' + target)
    if (pages.has(target)) {
      targets.add(target)
      if (dest.hash) assert(pages.get(target).includes('id="' + decodeURIComponent(dest.hash.slice(1)) + '"'),file + ': missing ' + value)
    }
  }
  linked.set(file,targets)
}
const reached = new Set(['index.html'])
for (const page of reached) for (const target of linked.get(page)) reached.add(target)
assert.equal(reached.size,pages.size,'Unlinked content page')
console.log('Verified navigation, assets, sitemap and publisher metadata for',pages.size,'pages.')

if (process.argv.includes('--live')) {
  const get = url => fetch(url,{signal:AbortSignal.timeout(15000),redirect:'manual'})
  const paths = [...pageList,'ads.txt','robots.txt','sitemap.xml','style.css','navigation.js','examples.js','search-example.js','portfolio-check.js']
  for (const path of paths) {
    const res = await get(pageUrl(path))
    assert.equal(res.status,200,path)
    assert((await res.text()).replace(/\r\n/g,'\n') === text(path),'Deployed content differs for ' + path)
  }
  for (const row of JSON.parse(text('vercel.json')).redirects) {
    const response = await get(pageUrl(row.source))
    assert([301,308].includes(response.status),row.source)
    assert.equal(new URL(response.headers.get('location'),root).href,new URL(row.destination,root).href,row.source)
  }
  const missing = await get(root+'missing-portfolio-page-check')
  assert.equal(missing.status,404)
  assert((await missing.text()).includes('noindex'))
  console.log('Verified live files, redirects and missing-page response.')
}
