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
