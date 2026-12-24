const email = document.getElementById('email-address')
const form = document.getElementById('contact-form')
const subject = document.getElementById('subject-category')
const message = document.getElementById('user-message')
const feedback = document.getElementById('form-feedback')
const copy = document.getElementById('copy-email')
const prompts = {
  general: 'What would you like to discuss?',
  collaboration: 'Who will use the app? What should they be able to do?',
  opportunity: 'Tell me about the role, the team and the location.',
  feedback: 'Which tool did you use? What happened and what did you expect?'
}

function setPrompt() {
  message.placeholder = prompts[subject.value]
}
setPrompt()
subject.addEventListener('change', setPrompt)
form.addEventListener('input', event => {
  event.target.setCustomValidity('')
  feedback.textContent = ''
})
form.addEventListener('submit', event => {
  event.preventDefault()
  const name = document.getElementById('user-name')
  const sender = document.getElementById('user-email')
  for (const input of [name, message]) {
    if (!input.value.trim()) {
      input.setCustomValidity('Please enter more than spaces.')
      input.reportValidity()
      return
    }
  }
  const title = subject.selectedOptions[0].textContent + ' from ' + name.value.trim()
  const body = message.value.trim() + '\n\nReply to ' + sender.value.trim()
  feedback.textContent = 'Send the draft in your email app. If it does not open, copy the message and use my email address on this page.'
  location.href = email.href + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
})
form.hidden = false

if (navigator.clipboard?.writeText) {
  copy.hidden = false
  let timer
  copy.addEventListener('click', async () => {
    const status = document.getElementById('copy-feedback')
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(email.textContent)
      status.textContent = 'Email address copied.'
    } catch {
      status.textContent = 'Select the address above to copy it manually.'
    }
    timer = setTimeout(() => { status.textContent = '' }, 4000)
  })
}
