// The examples are synthetic. No requests or browser storage are needed.
const library = [
  {title: 'Graph paths in a maze', excerpt: 'Visit connected cells.', category: 'Algorithms', tags: ['maze']},
  {title: 'Photography basics', excerpt: 'Set an exposure.', category: 'Media', tags: ['camera']},
  {title: 'Finding short paths', excerpt: 'Compare routes.', category: 'Algorithms', tags: ['graph']}
]

function tokens(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
}

function displayMatches(id, titles, empty) {
  const list = document.getElementById(id)
  const entries = titles.length ? titles : [empty]
  list.replaceChildren(...entries.map(title => {
    const item = document.createElement('li')
    item.textContent = title
    return item
  }))
}

const lab = document.getElementById('search-lab')
const input = document.getElementById('sample-query')
function compareSearch() {
  const phrase = input.value.trim().toLowerCase()
  const terms = tokens(phrase)
  const continuous = []
  const all = []
  for (const article of library) {
    const fields = [article.title, article.excerpt, article.category, ...article.tags]
    if (phrase && fields.some(field => field.toLowerCase().includes(phrase))) {
      continuous.push(article.title)
    }
    const vocabulary = new Set(fields.flatMap(tokens))
    if (terms.length && terms.every(term => vocabulary.has(term))) all.push(article.title)
  }
  displayMatches('phrases', continuous, phrase ? 'No matches' : 'Enter a query')
  displayMatches('words', all, terms.length ? 'No matches' : 'Enter a word')
}

input.addEventListener('input', compareSearch)
for (const button of lab.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    input.value = button.textContent
    compareSearch()
  })
}
compareSearch()
lab.hidden = false
