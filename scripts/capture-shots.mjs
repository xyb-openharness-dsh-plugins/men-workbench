#!/usr/bin/env node
/**
 * capture-shots.mjs — 生成小腺宝 MenPal 10 张高清真实渲染截图墙
 * 输出目录：docs/screenshots/*.png（含看板、3D翻转卡、一图秀、治疗弹窗、基因分型、嗜铬专护、临床试验、疾病概要、设置、390px移动端）
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT || 0)
const OUT_DIR = join(ROOT, 'docs', 'screenshots')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try {
    const b = await readFile(file)
    rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b)
  } catch { rsp.writeHead(404).end() }
})

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean).find(existsSync)

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

await new Promise((r) => server.listen(PORT, '127.0.0.1', r))
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (name) => {
  await page.screenshot({ path: join(OUT_DIR, name) })
  console.log('saved docs/screenshots/' + name)
}

try {
  await page.goto(base, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')
  await sleep(300)

  // 01: 看板总览（档案 A 林先生 · MEN2A RET p.C634R 塞普替尼随访）
  await shot('01-dashboard-overview.png')

  // 02: 4组8项 3D 翻转指标卡（档案 B 苏女士 · MEN1 3P 多腺体随访，首卡翻转）
  await page.evaluate(() => {
    window.MEN_APP.state.profileId = 'men-b'
    window.MEN_APP.state.page = 'metrics'
    window.MEN_APP.state.sub.metrics = 'cards'
    window.MEN_APP.render()
    document.querySelector('.flip-card')?.click()
  })
  await sleep(350)
  await shot('02-metrics-cards-flip.png')

  // 03: 多指标一图秀（5刻度 + 治疗泳道 + 末端数值标签，切回档案 A 展示降钙素/CEA/PTH/血浆游离MNs）
  await page.evaluate(() => {
    window.MEN_APP.state.profileId = 'men-a'
    window.MEN_APP.state.sel = ['CALCITONIN', 'CEA', 'PTH', 'PLASMA_FMN']
    window.MEN_APP.state.page = 'timeline'
    window.MEN_APP.state.sub.timeline = 'chart'
    window.MEN_APP.render()
  })
  await sleep(300)
  await shot('03-timeline-one-chart.png')

  // 04: 治疗历程与新增治疗事件弹窗（含围术期嗜铬细胞瘤铁律提醒）
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'treatment'
    window.MEN_APP.state.sub.treatment = 'regimen_plan'
    window.MEN_APP.render()
    document.querySelector('[data-action="add-treatment"]')?.click()
  })
  await sleep(250)
  await shot('04-treatment-dialog.png')
  await page.evaluate(() => document.getElementById('dialog-cancel')?.click())

  // 05: MEN1/MEN2 胚系基因分型与 ATA 2015 分类原话
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'treatment'
    window.MEN_APP.state.sub.treatment = 'genetics'
    window.MEN_APP.render()
  })
  await sleep(250)
  await shot('05-men-genetics-ata.png')

  // 06: 专科随访：嗜铬细胞瘤排查与术前 α 阻滞准备铁律
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'care'
    window.MEN_APP.state.sub.care = 'pheo_safety'
    window.MEN_APP.render()
  })
  await sleep(250)
  await shot('06-care-pheo-safety.png')

  // 07: 临床试验三要素 + 35号 .tc-score 评分方块
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'trials'
    window.MEN_APP.state.sub.trials = 'match'
    window.MEN_APP.render()
  })
  await sleep(250)
  await shot('07-trials-match.png')

  // 08: 疾病概要弹窗（36号）
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'dashboard'
    window.MEN_APP.state.sub.dashboard = 'overview'
    window.MEN_APP.render()
    document.getElementById('btn-primer')?.click()
  })
  await sleep(300)
  await shot('08-disease-primer.png')
  await page.keyboard.press('Escape')
  await sleep(250)

  // 09: 本机设置与快照状态
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'settings'
    window.MEN_APP.state.sub.settings = 'snapshot'
    window.MEN_APP.render()
  })
  await sleep(250)
  await shot('09-settings-snapshot.png')

  // 10: 移动端 390px 窄屏看板验收（无横向溢出）
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
  await page.evaluate(() => {
    window.MEN_APP.state.page = 'dashboard'
    window.MEN_APP.state.sub.dashboard = 'overview'
    window.MEN_APP.render()
  })
  await sleep(300)
  await shot('10-mobile-390.png')
} finally {
  await browser.close()
  server.close()
}
