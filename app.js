'use strict'

const root = document.documentElement
const header = document.querySelector('.site-header')
const menu = document.querySelector('.menu-toggle')
const sceneButtons = document.querySelectorAll('[data-scene]')
const navLinks = [...document.querySelectorAll('nav a')]
const sections = navLinks.map(link => document.querySelector(link.hash))
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const landscape = document.querySelector('.landscape')
const hero = document.querySelector('.hero')

function changeScene(scene) {
  root.dataset.theme = scene
  for (const button of sceneButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.scene === scene))
  }
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim()
}

changeScene(root.dataset.theme)
for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    changeScene(button.dataset.scene)
    try { localStorage.setItem('meet-scene', button.dataset.scene) } catch {}
  })
}

function setMenu(open) {
  header.classList.toggle('expanded', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}
menu.addEventListener('click', event => {
  const opening = !header.classList.contains('expanded')
  setMenu(opening)
  if (opening && event.detail === 0) navLinks[0].focus({ preventScroll: true })
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    setMenu(false)
    menu.focus()
  }
})
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))

let activeSection = -1
function trackScroll() {
  const y = Math.max(0, scrollY)
  header.classList.toggle('scrolled', y > 36)
  const index = sections.findLastIndex(section => section.offsetTop <= y + innerHeight * .3)
  if (activeSection !== index) {
    navLinks.forEach((link, position) => {
      if (position === index) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    activeSection = index
  }
  if (y <= hero.offsetHeight) {
    landscape.style.transform = reducedMotion.matches ? '' : 'translate3d(0,' + y * .12 + 'px,0)'
  }
}
window.addEventListener('scroll', trackScroll, { passive: true })
window.addEventListener('resize', trackScroll)
trackScroll()

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const appear = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.remove('waiting')
      appear.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -4% 0px' })
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('waiting')
    appear.observe(element)
  })
}

const clocks = document.querySelectorAll('#local-clock, #footer-clock')
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true })
function localTime() {
  const now = clock.format(new Date())
  for (const time of clocks) time.textContent = now
}
localTime()
setInterval(localTime, 15000)

const logos = document.querySelector('.technologies')
const duplicate = logos.cloneNode(true)
duplicate.setAttribute('aria-hidden', 'true')
logos.after(duplicate)

const projects = [...document.querySelectorAll('.project')]
const filters = document.querySelectorAll('[data-filter]')
document.querySelector('[data-filter="all"] span').textContent = projects.length
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button))
    projects.forEach(project => {
      project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter
      if (!project.hidden && !reducedMotion.matches) {
        project.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 350, easing: 'ease-out' })
      }
    })
    trackScroll()
  })
}

// Keep each case study addressable, without adding extra history entries on Next.
const dialog = document.querySelector('dialog')
const pageTitle = document.title
const studyTitle = dialog.querySelector('#detail-title')
const nextStudy = dialog.querySelector('.next-project')
const projectName = project => project.querySelector('.project-open').textContent.trim()
const projectHash = project => '#project/' + project.dataset.slug
const projectCount = (index, total) => [index + 1, total].map(value => String(value).padStart(2, '0')).join(' / ')
let currentStudy
let selection = projects

function displayStudy(project) {
  currentStudy = project
  const contents = project.querySelector('template').content.cloneNode(true)
  studyTitle.textContent = projectName(project)
  document.title = studyTitle.textContent + ' — Meet Parekh'
  dialog.querySelector('.study-position').textContent = 'Project ' + projectCount(selection.indexOf(project), selection.length)
  dialog.querySelector('.study-category').textContent = project.dataset.type
  dialog.querySelector('.detail-cover').replaceChildren(project.querySelector('.cover').cloneNode())
  dialog.querySelector('.detail-tags').replaceChildren(project.querySelector('.tags').cloneNode(true))
  dialog.querySelector('.detail-actions').replaceChildren(contents.querySelector('.actions'))
  dialog.querySelector('.detail-text').replaceChildren(contents)
  const next = selection[(selection.indexOf(project) + 1) % selection.length]
  nextStudy.querySelector('strong').textContent = projectName(next)
  if (!dialog.open) dialog.showModal()
  dialog.querySelector('.study-scroll').scrollTop = 0
  studyTitle.focus({ preventScroll: true })
}

function openStudy(project, group = projects) {
  selection = group
  history.pushState({ fromPortfolio: true }, '', projectHash(project))
  displayStudy(project)
}

function dismissStudy() {
  dialog.close()
  document.title = pageTitle
  if (history.state?.fromPortfolio) {
    history.back()
  } else {
    history.replaceState(null, '', '#projects')
    document.getElementById('projects').scrollIntoView({ behavior: 'instant' })
    currentStudy.querySelector('.project-open').focus({ preventScroll: true })
  }
}

function syncStudy() {
  const selected = projects.find(project => projectHash(project) === location.hash)
  if (selected) {
    selection = projects
    displayStudy(selected)
  } else if (dialog.open) {
    dialog.close()
    document.title = pageTitle
  }
}
window.addEventListener('hashchange', syncStudy)
syncStudy()
nextStudy.addEventListener('click', () => {
  const next = selection[(selection.indexOf(currentStudy) + 1) % selection.length]
  history.replaceState(history.state, '', projectHash(next))
  displayStudy(next)
})
projects.forEach(project => {
  project.querySelector('.project-open').addEventListener('click', () => {
    openStudy(project, projects.filter(entry => !entry.hidden))
  })
})

let featuredIndex = 0
const feature = document.querySelector('.featured-open')
function stepProject(delta) {
  featuredIndex = (featuredIndex + delta + projects.length) % projects.length
  const next = projects[featuredIndex]
  feature.querySelector('#feature-index').textContent = projectCount(featuredIndex, projects.length)
  feature.querySelector('#feature-title').textContent = next.dataset.short || next.querySelector('h3').textContent.trim()
  feature.querySelector('.cover').className = next.querySelector('.cover').className
  if (delta && !reducedMotion.matches) {
    feature.animate([{ transform: 'translateX(' + (delta * 9) + 'px)', opacity: .2 }, { transform: 'none', opacity: 1 }],
      { duration: 320, easing: 'ease-out' })
  }
}
stepProject(0)
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => stepProject(Number(button.dataset.step)))
})
let swipeStart = null
let justSwiped = false
feature.addEventListener('pointerdown', event => {
  justSwiped = false
  if (event.pointerType === 'mouse' || !event.isPrimary) return
  swipeStart = event.clientX
  feature.setPointerCapture(event.pointerId)
})
feature.addEventListener('pointercancel', () => { swipeStart = null })
feature.addEventListener('pointerup', event => {
  if (swipeStart === null) return
  const distance = event.clientX - swipeStart
  swipeStart = null
  if (Math.abs(distance) > 32) {
    justSwiped = true
    stepProject(distance < 0 ? 1 : -1)
  }
})
feature.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  stepProject(event.key === 'ArrowLeft' ? -1 : 1)
})
feature.addEventListener('click', event => {
  if (!justSwiped || event.detail === 0) openStudy(projects[featuredIndex])
  justSwiped = false
})
dialog.addEventListener('cancel', event => {
  event.preventDefault()
  dismissStudy()
})
dialog.querySelector('.close').addEventListener('click', dismissStudy)
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    dismissStudy()
  }
})

document.querySelector('#year').textContent = new Date().getFullYear()
const emailLink = document.querySelector('.email-row a')
const feedback = document.querySelector('.copied')
let messageTimer
document.querySelector('.copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(emailLink.textContent.trim())
    feedback.textContent = 'Email address copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(emailLink)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    feedback.textContent = 'Email selected. Use Copy to save it.'
  }
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => { feedback.textContent = '' }, 3000)
})

// Paint small, independently banking birds and points of light over the landscape.
function animateSky() {
  const canvas = document.querySelector('#sky')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const birds = [
    // Horizontal and vertical offset, wingspan, banking angle and phase.
    [-87, 18, 15, -.15, 1], [-51, 1, 22, -.25, 4], [-32, 34, 12, .22, 3],
    [0, -17, 28, .15, 0], [35, 5, 18, .38, 2], [66, 22, 14, .12, 5], [93, 10, 10, -.24, 7]
  ]
  const sparks = Array.from({length: 65}, () => ({
    x: Math.random(), y: Math.random(), speed: .35 + Math.random(), size: .5 + Math.random() * 1.1
  }))
  let width, height, frame, compact, flockX, flockY, previous = 0, time = 0, visible = true
  let night = root.dataset.theme === 'night' ? 1 : 0

  function sizeCanvas() {
    const scale = Math.min(2, devicePixelRatio || 1)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * scale
    canvas.height = height * scale
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    compact = width <= 760 && !(width >= 551 && innerHeight <= 555 && width > innerHeight)
    const actions = hero.querySelector('.actions')
    const titleEdge = document.querySelector('h1 span').getBoundingClientRect().right
    flockX = compact ? .31 * width : Math.max(.64 * width, titleEdge + .104 * width)
    flockY = compact ? Math.max(.609 * height, actions.offsetTop + actions.offsetHeight + 48) : height * .27
    if (reducedMotion.matches) draw(0)
  }

  function drawBird(x, y, span, angle, phase) {
    const wing = .24 + .17 * Math.sin(phase * 6) * Math.max(0, Math.cos(phase * 1.6))
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(span, span)
    ctx.beginPath()
    ctx.moveTo(-.54, -wing)
    ctx.quadraticCurveTo(-.22, -wing - .03, 0, -.075)
    ctx.quadraticCurveTo(.2, -wing, .52, -wing * .86)
    ctx.quadraticCurveTo(.25, -wing * .64, .045, .015)
    ctx.lineTo(-.04, .04)
    ctx.quadraticCurveTo(-.23, -wing * .76, -.54, -wing)
    ctx.fill()
    ctx.restore()
  }

  function draw(now) {
    const still = reducedMotion.matches
    if (!still) {
      frame = requestAnimationFrame(draw)
      if (now - previous < 1000 / 40) return
    }
    const elapsed = still ? 0 : Math.min(.08, (now - previous) / 1000)
    previous = now
    time += elapsed
    night += (Number(root.dataset.theme === 'night') - night) * (still ? 1 : Math.min(1, elapsed * 4))
    ctx.clearRect(0, 0, width, height)
    const scale = compact ? .6 : Math.min(width / 1380, 1.25)
    const x = flockX + Math.sin(time * .15) * width * .023
    const y = flockY + Math.sin(time * .24) * 12
    ctx.fillStyle = '#203830'
    ctx.globalAlpha = .83 * (1 - night)
    for (const [dx, dy, span, angle, phase] of birds) {
      drawBird(x + dx * scale + 6 * Math.sin(time * .41 + phase),
        y + dy * scale + 5 * Math.sin(time * .7 + phase), span * scale,
        angle + .1 * Math.sin(time + phase), time + phase)
    }
    for (const point of sparks) {
      const star = point.y < .55
      const level = star ? night : .55 + .35 * night
      if (level < .01 || (star && compact)) continue
      const phase = time * point.speed + point.x * 118
      const px = point.x * width + (star ? 0 : Math.sin(phase * .46) * 17)
      const py = star ? point.y * height * .7 : height * (.56 + .37 * point.y) + 20 * Math.cos(phase * .68)
      ctx.fillStyle = star ? '#e5faff' : '#fff2a1'
      ctx.globalAlpha = level * (.5 + .48 * Math.cos(phase))
      ctx.beginPath()
      ctx.arc(px, py, point.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    if (reducedMotion.matches) draw(0)
    else frame = requestAnimationFrame(draw)
  }
  new MutationObserver(sync).observe(root, { attributeFilter: ['data-theme'] })
  window.addEventListener('resize', sizeCanvas)
  document.fonts.ready.then(sizeCanvas)
  document.addEventListener('visibilitychange', sync)
  reducedMotion.addEventListener('change', () => { sync(); trackScroll() })
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(hero)
  sizeCanvas()
  sync()
}
animateSky()
