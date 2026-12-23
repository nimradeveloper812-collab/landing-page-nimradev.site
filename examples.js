const swap = document.querySelector('#swap')
if (swap) {
  swap.hidden = false
  let flipped = false
  swap.addEventListener('click', () => {
    flipped = !flipped
    document.querySelector('#pair').innerHTML = flipped
      ? '<strong>Theory A · Lab B</strong><br>(3 × 4 + 1 × 3) ÷ 4 = 3.75 GPA'
      : '<strong>Theory B · Lab A</strong><br>(3 × 3 + 1 × 4) ÷ 4 = 3.25 GPA'
  })
}

const planner = document.querySelector('#planner')
if (planner) {
  const fields = [...planner.querySelectorAll('input')]
  const output = planner.querySelector('output')
  function updateMap() {
    if (fields.some(field => !field.validity.valid)) {
      output.textContent = 'Enter whole numbers up to 9,999. Include at least one report page.'
      return
    }
    let total = 0
    const sections = fields.map((field, index) => {
      const count = field.valueAsNumber
      if (!count) return ''
      const start = total + 1
      total += count
      const span = count === 1 ? 'page ' + start : 'pages ' + start + '–' + total
      return ['Cover', 'Report', 'Appendix'][index] + ' ' + span
    })
    output.textContent = sections.filter(Boolean).join(' · ') + ' · Total ' + total
  }
  planner.hidden = false
  planner.addEventListener('input', updateMap)
  updateMap()
}

function bindExample(id, render) {
  const lab = document.getElementById(id)
  if (!lab) return
  const fields = [...lab.querySelectorAll('input, select')]
  const result = lab.querySelector('output')
  const initial = fields.map(field => field.value)
  function update() {
    const invalid = fields.find(field => !field.validity.valid)
    if (invalid) {
      result.textContent = 'Enter a whole number from ' + invalid.min + ' to ' + invalid.max + '.'
      return
    }
    result.textContent = render(...fields.map(field =>
      field.type === 'number' ? field.valueAsNumber : field.value))
  }
  lab.addEventListener('input', update)
  lab.querySelector('.reset-example').addEventListener('click', () => {
    fields.forEach((field, i) => { field.value = initial[i] })
    update()
  })
  update()
  lab.hidden = false
}

bindExample('budget', (copies, kib) => {
  const size = bytes => bytes >= 1048576
    ? (bytes / 1048576).toFixed(2) + ' MiB'
    : (bytes / 1024).toFixed(2) + ' KiB'
  const original = copies * kib * 1024
  const encoded = copies * 4 * Math.ceil(kib * 1024 / 3)
  return 'JPEG files · ' + size(original) + '\nEmbedded text · ' + size(encoded) +
    '\nExtra space · ' + size(encoded - original)
})

bindExample('restore', (cable, price) => {
  const saved = [{id: 1, name: 'Cable', price: 450}, {id: 2, name: 'Charger', price: 1800}]
  const catalogue = [{...saved[1], price}]
  if (cable === 'kept') catalogue.push(saved[0])
  const restored = saved.map(item => catalogue.find(p => p.id === item.id)).filter(Boolean)
  const total = restored.reduce((sum, item) => sum + item.price, 0)
  const rupees = n => 'Rs ' + n.toLocaleString('en-US')
  const changes = []
  if (cable === 'removed') changes.push('Cable removed.')
  if (price !== saved[1].price) changes.push('Charger previously ' + rupees(saved[1].price) + '.')
  return restored.map(item => item.name + ' · ' + rupees(item.price)).join('\n') +
    '\nCurrent total · ' + rupees(total) + '\n' + (changes.join(' ') || 'No changes.')
})

bindExample('paging', (matches, requested) => {
  if (!matches) return 'No matching products. Clear a filter to see more items.'
  const size = 12
  const pages = Math.ceil(matches / size)
  const page = Math.min(requested, pages)
  const offset = (page - 1) * size
  const last = Math.min(offset + size, matches)
  const range = offset + 1 === last ? 'Item ' + last : 'Items ' + (offset + 1) + '–' + last
  return (page !== requested ? 'Page ' + requested + ' is outside the results. Showing the last page.\n' : '') +
    'Page ' + page + ' of ' + pages + ' · Skip ' + offset + ' rows\n' + range + ' of ' + matches
})
