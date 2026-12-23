// Viewport screenshots at 1440x900, 390x844 and 360x740 via headless Chrome + CDP (no deps; needs global WebSocket: Bun or Node >= 22).
// Emulates the real viewport width, reports horizontal overflow (page and drawer), checks dropdowns, drawer drag, detail panel and Kamus.
// Usage: bun run dev (port 5181), then: bun run shots [url]
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.argv[2] ?? 'http://localhost:5181/'
const ONLY = process.argv[3] // optional viewport name filter, e.g. mobile-360
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
mkdirSync('shots', { recursive: true })

const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', '--hide-scrollbars', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cdp-'))}`, 'about:blank'], { stdio: 'ignore' })
const killTimer = setTimeout(() => chrome.kill('SIGKILL'), 400000)

try {
  let targets
  for (let attempt = 0; attempt < 50 && !targets; attempt++) {
    try { targets = await (await fetch('http://127.0.0.1:9333/json')).json() } catch { await sleep(100) }
  }

  const socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve) => socket.addEventListener('open', resolve))

  let messageId = 0
  const pending = new Map()
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
  })
  const send = (method, params = {}) => new Promise((resolve) => { const id = ++messageId; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })) })
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shoot = async (name) => writeFileSync(`shots/${name}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))

  const drawerState = () => evaluate(`({ y: Math.round(new DOMMatrix(getComputedStyle(document.querySelector('[data-drawer]')).transform).f), label: document.querySelector('[data-drawer-handle]').getAttribute('aria-label') })`)
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 })
  const tabCenter = `(() => { const rect = document.querySelector('[data-drawer] [role=tablist]').children[1].getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } })()`
  const selectedTab = `document.querySelector('[data-drawer] [role=tablist] [aria-selected=true]').textContent.trim()`

  for (const [name, width, height, mobile] of [['desktop-1440', 1440, 900, false], ['mobile-390', 390, 844, true], ['mobile-360', 360, 740, true]]) {
    if (ONLY && name !== ONLY) continue
    console.log(`${name}: start`)
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
    await send('Page.navigate', { url: URL })
    await sleep(3500)

    const dropdowns = await evaluate(`(async () => { const results = []; for (const button of document.querySelectorAll('[data-dd]')) { button.click(); await new Promise((resolve) => setTimeout(resolve, 120)); const popovers = document.querySelectorAll('[data-popover]'); results.push(popovers.length === 1 && !!popovers[0].querySelector('[aria-label=Tutup]')); popovers[0]?.querySelector('[aria-label=Tutup]').click(); await new Promise((resolve) => setTimeout(resolve, 120)) } return results.every(Boolean) + ' (' + results.length + ' dropdowns)' })()`)
    console.log(`${name}: dropdowns open one popover with close button: ${dropdowns}`)

    for (const snap of ['default', 'expanded', 'collapsed']) {
      if (snap !== 'default') { await evaluate(`document.querySelector('[data-drawer-handle]').click()`); await sleep(1200) }
      await shoot(`${name}-${snap}`)
      console.log(`${name}-${snap}:`, JSON.stringify(await drawerState()))
    }

    const tab = await evaluate(tabCenter)
    await mouse('mousePressed', tab.x, tab.y)
    for (let step = 1; step <= 10; step++) { await mouse('mouseMoved', tab.x, tab.y - step * 25); await sleep(16) }
    await mouse('mouseReleased', tab.x, tab.y - 250); await sleep(600)
    console.log(`${name}: drag up 250px from collapsed ->`, JSON.stringify(await drawerState()), `tab after drag: ${await evaluate(selectedTab)}`)
    const tabAgain = await evaluate(tabCenter)
    await mouse('mousePressed', tabAgain.x, tabAgain.y); await mouse('mouseReleased', tabAgain.x, tabAgain.y); await sleep(300)
    console.log(`${name}: tab after click: ${await evaluate(selectedTab)}`)

    // Back to the data tab, fully expanded, then page through the drawer content.
    await evaluate(`document.querySelector('[data-drawer] [role=tablist]').children[0].click()`)
    for (let attempt = 0; attempt < 4 && (await drawerState()).label !== 'Ciutkan panel data'; attempt++) { await evaluate(`document.querySelector('[data-drawer-handle]').click()`); await sleep(500) }
    await sleep(600)
    const overflow = await evaluate(`(() => { const content = document.querySelector('[data-drawer-content]'); const wide = [...content.querySelectorAll('*')].filter((element) => element.getBoundingClientRect().right > innerWidth + 1 && !element.closest('.scroll-x')).length; return { page: document.documentElement.scrollWidth - innerWidth, drawer: content.scrollWidth - content.clientWidth, elementsPastEdge: wide } })()`)
    console.log(`${name}: horizontal overflow (px) ${JSON.stringify(overflow)}`)
    const contentHeight = await evaluate(`document.querySelector('[data-drawer-content]').scrollHeight`)
    for (let page = 0; page * (height - 200) < contentHeight && page < 12; page++) {
      await evaluate(`document.querySelector('[data-drawer-content]').scrollTop = ${page * (height - 200)}`); await sleep(250)
      await shoot(`${name}-content-${String(page + 1).padStart(2, '0')}`)
    }

    await evaluate(`document.querySelector('[data-entity^="unit:"]').click()`); await sleep(800)
    await shoot(`${name}-detail-unit`)
    console.log(`${name}: detail panel: ${await evaluate(`document.querySelector('[data-detail-title]')?.textContent`)}`)
    await evaluate(`document.querySelector('[aria-label="Tutup rincian"]').click()`); await sleep(300)

    await evaluate(`document.querySelector('[data-open-kamus]').click()`); await sleep(800)
    await shoot(`${name}-kamus`)
    console.log(`${name}: kamus entries: ${await evaluate(`document.querySelectorAll('[data-kamus-code]').length`)}`)
    await evaluate(`document.querySelector('[aria-label="Tutup kamus"]').click()`); await sleep(300)
  }

  socket.close()
} finally {
  clearTimeout(killTimer)
  chrome.kill()
}
