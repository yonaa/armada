// Full-height screenshots of hash-routed pages at 1440 and 390 wide, plus a horizontal-overflow report.
// Usage: bun run dev (port 5181), then: bun scripts/page-shots.mjs bus [truk ...]   (WIDTHS=360 to add/replace widths)
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PATHS = process.argv.slice(2)
const WIDTHS = (process.env.WIDTHS ?? '1440,390').split(',').map(Number)
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
mkdirSync('shots', { recursive: true })

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${process.env.PORT ?? 9334}`, '--hide-scrollbars', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cdp-'))}`, 'about:blank'], { stdio: 'ignore' })

try {
  let targets
  for (let attempt = 0; attempt < 50 && !targets; attempt++) {
    try { targets = await (await fetch(`http://127.0.0.1:${process.env.PORT ?? 9334}/json`)).json() } catch { await sleep(100) }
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

  for (const path of PATHS) {
    for (const [name, width, mobile] of WIDTHS.map((width) => [String(width), width, width < 768])) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile })
      await send('Page.navigate', { url: `http://localhost:5181/#/${path}` })
      await sleep(2500)
      const height = await evaluate(`Math.min(12000, (document.querySelector('[data-page-frame]')?.scrollHeight ?? 900) + 100)`)
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
      await sleep(600)
      const overflow = await evaluate(`(() => { const wide = [...document.querySelectorAll('[data-page-frame] *')].filter((element) => element.getBoundingClientRect().right > innerWidth + 1 && !element.closest('.scroll-x')).map((element) => element.tagName + '.' + element.className.toString().slice(0, 40)); return { page: document.documentElement.scrollWidth - innerWidth, frame: (() => { const frame = document.querySelector('[data-page-frame]'); return frame ? frame.scrollWidth - frame.clientWidth : null })(), past: wide.slice(0, 5) } })()`)
      writeFileSync(`shots/page-${path || 'home'}-${name}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))
      console.log(`${path}@${name}: height ${height}, overflow ${JSON.stringify(overflow)}`)
    }
  }

  socket.close()
} finally {
  chrome.kill()
}
