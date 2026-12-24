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
const descriptions = new Set()
const linked = new Map()
for (const [file, html] of pages) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim()
  assert(title && !titles.has(title), file + ': missing or duplicate title')
  titles.add(title)
  const meta = key => html.match(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"'))?.[1]
  const description = meta('description')
  assert(description && !descriptions.has(description), file + ': missing or duplicate description')
  descriptions.add(description)
  assert.equal(meta('og:url'),pageUrl(file))
  assert.equal(meta('og:title'),title)
  assert.equal(meta('og:description'),description)
  const preview = new URL(meta('og:image'))
  assert.equal(preview.origin,new URL(root).origin)
  assert(existsSync(preview.pathname.slice(1)),file + ': missing preview')
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  const graph = schema['@graph']
  assert(graph.some(item => item.url === pageUrl(file) && item.name === title.replaceAll('&amp;','&')),file + ': stale structured data')
  const article = graph.find(item => item['@type'] === 'Article')
  if (article) {
    assert(article.datePublished <= article.dateModified)
    assert.equal(article.author.url,root+'about.html')
    assert.equal(article.headline,html.match(/<h1>([^<]*)<\/h1>/)[1].replaceAll('&amp;','&'))
  }
  assert(!html.includes('href="index.html'),file + ': avoid redirecting links')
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
const home = pages.get('index.html')
assert.equal((home.match(/class="decision"/g) || []).length, (home.match(/class="card project-/g) || []).length, 'Every project card should include build notes')
assert(pages.get('contact.html').includes('src="contact.js"'), 'Missing contact draft script')
const reached = new Set(['index.html'])
for (const page of reached) for (const target of linked.get(page)) reached.add(target)
assert.equal(reached.size,pages.size,'Unlinked content page')
console.log('Verified navigation, assets, sitemap and publisher metadata for',pages.size,'pages.')

if (process.argv.includes('--live')) {
  async function get(url) {
    for (let attempt = 0; ; attempt++) {
      try {
        return await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'manual'})
      } catch (error) {
        if (attempt || (error.cause?.code !== 'UND_ERR_CONNECT_TIMEOUT' && error.name !== 'TimeoutError')) {
          throw new Error('Could not read ' + url, {cause:error})
        }
      }
    }
  }
  const paths = [...pageList,...readdirSync('.').filter(file => /^google[a-f0-9]+\.html$/.test(file)),'ads.txt','robots.txt','sitemap.xml','stack.svg','favicon.svg','style.css','site.webmanifest','navigation.js','contact.js','examples.js','search-example.js','portfolio-check.js']
  for (const path of paths) {
    const res = await get(pageUrl(path))
    assert.equal(res.status,200,path)
    assert(!/noindex/i.test(res.headers.get('x-robots-tag') || ''),path)
    assert((await res.text()).replace(/\r\n/g,'\n') === text(path),'Deployed content differs for ' + path)
  }
  for (const path of ['fonts/inter-latin-wght-normal.woff2','og-image.png','Nimra-Resume.pdf']) {
    const response = await get(pageUrl(path))
    assert.equal(response.status,200,path)
    assert(readFileSync(path).equals(Buffer.from(await response.arrayBuffer())),path)
  }
  for (const file of readdirSync('previews').filter(name=>name.endsWith('.jpg'))) {
    const path = 'previews/' + file
    const response = await get(pageUrl(path))
    assert.equal(response.status,200,path)
    assert.match(response.headers.get('content-type'),/^image\/jpeg/,path)
    assert(readFileSync(path).equals(Buffer.from(await response.arrayBuffer())),path)
  }
  for (const row of JSON.parse(text('vercel.json')).redirects) {
    if (row.has) {
      const host = row.has.find(condition => condition.type === 'host')
      assert.equal(host.value, 'www.nimradev.site')
      const aliases = row.source === '/' ? ['', '?via=home'] : ['pdf-guide.html', 'ads.txt']
      for (const path of aliases) {
        const alias = await get('https://' + host.value + '/' + path)
        assert([301,308].includes(alias.status), 'www redirect: ' + path)
        assert.equal(new URL(alias.headers.get('location'),root).href,root + path)
      }
      continue
    }
    const response = await get(pageUrl(row.source))
    assert([301,308].includes(response.status),row.source)
    assert.equal(new URL(response.headers.get('location'),root).href,new URL(row.destination,root).href,row.source)
  }
  const missing = await get(root+'missing-portfolio-page-check')
  assert.equal(missing.status,404)
  assert((await missing.text()).includes('noindex'))
  console.log('Verified live files, redirects and missing-page response.')
}
