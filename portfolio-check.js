// Parse into detached template content. Never attach source nodes to the document.
function inspectPortfolio(source) {
  const template = document.createElement('template')
  template.innerHTML = source
  const root = template.content
  const all = selector => Array.from(root.querySelectorAll(selector))
  const short = value => value.trim().replace(/\s+/g, ' ').slice(0, 74)
  const groups = []
  function group(name, passed) {
    const item = {name, passed, issues: []}
    groups.push(item)
    return message => item.issues.push(message)
  }

  const titles = all('title').filter(el => !el.closest('svg'))
  const title = group('Document title', 'One non-empty title.')
  if (!titles.length) title('Add a <title> with your name and role inside <head>.')
  if (titles.length > 1) title('Keep a single document title. Found ' + titles.length + '.')
  if (titles.length && !titles[0].textContent.trim()) title('Give the empty <title> a useful name.')

  const headings = all('h1')
  const heading = group('Main heading', 'One H1 with text.')
  if (!headings.length) heading('Add an H1 that describes the page, such as your name and role.')
  if (headings.length > 1) heading('Found ' + headings.length + ' H1s. For a single portfolio, consider one H1 and H2s for the sections.')
  if (headings.length && !headings[0].textContent.trim()) heading('The first H1 has no text. Check its accessible name.')

  const mobile = group('Mobile viewport', 'Device width is specified.')
  if (!all('meta[name="viewport" i]').some(el => /(?:^|[,;\s])width\s*=\s*device-width(?:$|[,;\s])/i.test(el.content))) {
    mobile('Check for <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.')
  }

  const ids = new Set()
  const duplicate = group('Section IDs', 'No repeated or empty IDs found.')
  for (const el of all('[id]')) {
    if (!el.id.trim()) duplicate('Remove or name an empty ID on <' + el.localName + '>.')
    else if (ids.has(el.id)) duplicate('ID “' + short(el.id) + '” appears more than once. Rename the repeated target and update its links.')
    ids.add(el.id)
  }

  const links = all('a[href]')
  const named = new Set(all('a[name]').map(el => el.getAttribute('name')))
  const missing = group('Page links', 'No missing fragment targets or empty destinations detected.')
  const base = root.querySelector('base[href]')
  links.forEach((el, i) => {
    const href = el.getAttribute('href').trim()
    const label = short(el.textContent) || short(el.getAttribute('aria-label') || '') || 'Link ' + (i + 1)
    if (!href || href === '#') {
      missing('“' + label + '” has an empty destination. Add the intended URL or confirm that it scrolls to the top.')
    } else if (href.startsWith('#') && !href.startsWith('#:~:text=')) {
      if (base) {
        missing('Check “' + label + '” in the published page. A base URL can send a fragment to another document.')
        return
      }
      let id = href.slice(1).split(':~:')[0]
      try { id = decodeURIComponent(id) } catch { /* Keep literal IDs with percent signs. */ }
      if (!ids.has(id) && !named.has(id) && id.toLowerCase() !== 'top') {
        missing('“' + label + '” points to ' + short(href) + '. Add id="' + short(id) + '" or correct the link. Match the capitalisation.')
      }
    }
  })

  const images = all('img')
  const alt = group('Image alternatives', images.length ? 'All image elements have an alt attribute.' : 'No image elements found.')
  images.forEach((img, i) => {
    if (!img.hasAttribute('alt')) alt('Image ' + (i + 1) + ' has no alt attribute. Describe its purpose or use alt="" for a decorative image.')
  })

  const local = group('Device-only paths', 'No obvious device-only URLs in href or src attributes.')
  for (const el of all('[src],[href]')) {
    for (const attr of ['src', 'href']) {
      const value = (el.getAttribute(attr) || '').trim()
      if (/^(?:file:|blob:|[a-z]:[\\/]|\\\\|(?:https?:)?\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?:[:/?#]|$))/i.test(value)) {
        local('<' + el.localName + '> uses a local ' + attr + ' beginning “' + short(value).slice(0,32) + '”. Publish the asset and use a portable URL.')
      }
    }
  }

  const counts = links.length + (links.length === 1 ? ' link' : ' links') + ' · ' +
    images.length + (images.length === 1 ? ' image' : ' images')
  const total = groups.reduce((sum, item) => sum + item.issues.length, 0)
  return {groups, counts, total}
}

const sample = `<!doctype html>
<html lang="en"><head>
<title>Ayesha · Web developer</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
</head><body>
<h1>Ayesha Khan</h1>
<a href="#work">View projects</a>
<section id="projects"><h2>Course planner</h2>
<img src="planner.png"></section>
<a href="file:///Documents/CV.pdf">Get CV</a>
</body></html>`

const picker = document.querySelector('#portfolio-file')
const statusLine = document.querySelector('#check-status')
const report = document.querySelector('#report')
const results = document.querySelector('#findings')
const reset = document.querySelector('#clear-check')
let revision = 0
let exportText = ''

const pasted = document.getElementById('pasted-source')
function clearCheck(keepSource = false) {
  if (!keepSource) pasted.value = ''
  revision++
  picker.value = ''
  results.replaceChildren()
  exportText = ''
  statusLine.textContent = ''
  report.hidden = true
  reset.hidden = true
}

function showCheck(source, name) {
  if ((source.match(/<[a-z]/gi) || []).length > 30000) {
    statusLine.textContent = 'This export has too many elements. Check a smaller page with fewer than 30,000 tags.'
    return
  }
  if (!/<(?:!doctype\s+html|html|head|body|title|main|header|section|article|h1|div|p|a|img)\b/i.test(source)) {
    statusLine.textContent = 'No recognisable page markup found. Choose an HTML page or try the sample.'
    return
  }
  const {groups, counts, total} = inspectPortfolio(source)
  const summary = total ? total + (total === 1 ? ' item' : ' items') + ' to review' : 'No issues found in these seven checks'
  const lines = ['NimraDev · Portfolio check', name, counts, summary, 'Static HTML only. Test the published site separately.']
  for (const {name: label, passed, issues} of groups) {
    const row = document.createElement('details')
    const heading = document.createElement('summary')
    heading.textContent = label
    const badge = document.createElement('span')
    badge.textContent = issues.length ? 'Review · ' + issues.length : 'Checked'
    heading.append(badge)
    row.append(heading)
    row.open = issues.length > 0
    if (issues.length) row.className = 'needs-edit'
    lines.push('', label)
    const messages = issues.length ? issues : [passed]
    for (const message of messages.slice(0, 20)) {
      const p = document.createElement('p')
      p.textContent = message
      row.append(p)
      lines.push('- ' + message)
    }
    if (messages.length > 20) {
      const more = document.createElement('p')
      more.textContent = 'Showing 20 of ' + messages.length + '. Correct these and check again.'
      row.append(more)
      lines.push(more.textContent)
    }
    results.append(row)
  }
  exportText = lines.join('\n')
  document.querySelector('#check-summary').textContent = summary
  statusLine.textContent = name + ' · ' + counts
  report.hidden = false
  reset.hidden = false
}

document.getElementById('check-paste').addEventListener('click', () => {
  clearCheck(true)
  reset.hidden = false
  if (new Blob([pasted.value]).size > 5 * 1024 * 1024) {
    statusLine.textContent = 'Paste up to 5 MiB of HTML.'
    return
  }
  showCheck(pasted.value, 'Pasted source')
})
pasted.addEventListener('input', () => {
  clearCheck(true)
  reset.hidden = !pasted.value
})

function runSample() {
  clearCheck()
  showCheck(sample, 'Example portfolio')
}
picker.addEventListener('change', async () => {
  const file = picker.files[0]
  if (!file) return
  clearCheck()
  const run = revision
  if (!/\.html?$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
    statusLine.textContent = 'Choose an .html or .htm file up to 5 MiB.'
    return
  }
  statusLine.textContent = 'Reading the page on this device…'
  try {
    const text = await file.text()
    if (run === revision) showCheck(text, file.name)
  } catch {
    if (run === revision) statusLine.textContent = 'This file could not be read. Try a smaller UTF-8 HTML export.'
  }
})
document.querySelector('#try-sample').addEventListener('click', runSample)
reset.addEventListener('click', () => {
  clearCheck()
  if (location.hash === '#sample') history.replaceState(null, '', location.pathname + location.search)
  picker.focus()
})
document.querySelector('#save-report').addEventListener('click', () => {
  if (!exportText) return
  const url = URL.createObjectURL(new Blob([exportText], {type: 'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'portfolio-check.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
})
document.querySelector('#checker-controls').hidden = false
if (location.hash === '#sample') runSample()
