// Regenerate after editing titles, headings, descriptions or the sitemap.
import fs from 'node:fs'
const read = f => fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')
const root = 'https://nimradev.site/'
const site = {'@type':'WebSite','@id':root+'#website', name:'NimraDev', url:root, inLanguage:'en'}
const author = {'@type':'Person','@id':root+'about.html#nimra', name:'Nimra', url:root+'about.html'}
const published = {
  'gpa-guide':'2026-12-13', 'pdf-guide':'2026-12-14', 'catalog-pagination':'2026-12-14',
  'article-search':'2026-12-23','saved-enquiry':'2026-12-23','portfolio-export':'2026-12-23'
}
const decode = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#8209;', '‑')
const encode = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;')
const sitemap = read('sitemap.xml')
for (const [,url,updated] of sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
  const file = new URL(url).pathname.slice(1) || 'index.html'
  const slug = file.slice(0,-5)
  const old = read(file)
  const clean = old.replace(/<!-- Search metadata -->[\s\S]*?<!-- End search metadata -->\n/g,'')
  const title = decode(clean.match(/<title>(.+?)<\/title>/)[1])
  const description = decode(clean.match(/<meta name="description" content="([^"]+)"/)[1])
  const heading = decode(clean.match(/<h1>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g,''))
  const isArticle = Boolean(published[slug])
  const image = 'previews/'+slug+'.jpg'
  const hasPreview = fs.existsSync(image)
  const preview = root + (hasPreview ? image : 'og-image.png')
  const kind = {'about':'ProfilePage','contact':'ContactPage'}[slug] || 'WebPage'
  const page = {'@type':kind,'@id':url+'#page', url, name:title, description, inLanguage:'en',
    isPartOf:{'@id':site['@id']}}
  const graph = [site,page]
  if (slug === 'index') page.about = author
  if (slug === 'about') page.mainEntity = {...author,jobTitle:'Full-stack .NET developer',
    sameAs:['https://github.com/nimradeveloper812-collab','https://linkedin.com/in/nimra-602b68403']}
  if (slug === 'portfolio-check') page.mainEntity = {
    '@type':'WebApplication',name:heading,url,description,applicationCategory:'DeveloperApplication',
    operatingSystem:'Any',isAccessibleForFree:true, author
  }
  if (isArticle) {
    const id = url+'#article'
    page.mainEntity = {'@id':id}
    graph.push({'@type':'Article','@id':id, mainEntityOfPage:{'@id':page['@id']},
      headline:heading,description,author,image:preview,datePublished:published[slug],
      dateModified:updated,inLanguage:'en',isAccessibleForFree:true})
  }
  const metadata = [
    '<!-- Search metadata -->',
    '<meta property="og:site_name" content="NimraDev">',
    '<meta property="og:type" content="'+(isArticle?'article':'website')+'">',
    '<meta property="og:url" content="'+url+'">',
    '<meta property="og:title" content="'+encode(title)+'">',
    '<meta property="og:description" content="'+encode(description)+'">',
    '<meta property="og:image" content="'+preview+'">',
    '<meta property="og:image:width" content="'+(hasPreview?1200:512)+'">',
    '<meta property="og:image:height" content="'+(hasPreview?630:512)+'">',
    '<meta property="og:image:alt" content="'+encode(hasPreview?heading+' · NimraDev':'NimraDev logo')+'">',
    '<meta name="twitter:card" content="'+(hasPreview?'summary_large_image':'summary')+'">',
    '<script type="application/ld+json">',
    JSON.stringify({'@context':'https://schema.org','@graph':graph},null,2).replaceAll('<','\\u003c'),
    '</script>',
    '<!-- End search metadata -->'
  ].join('\n')
  const next = clean.replace('</head>', () => metadata+'\n</head>')
  if (next !== old) fs.writeFileSync(file,next)
}
