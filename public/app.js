/* 小腺宝 MenPal · 多发性内分泌腺瘤病（MEN1/MEN2 · 罕见病 #51 / 国家目录 #291）交互工作台
 * 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、导出、AI 上下文三出口代码级隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts']],
    ['metrics', '核心指标', ['cards', 'table', 'manage']],
    ['timeline', '病情一图秀', ['chart', 'tracks']],
    ['treatment', '基因分型与治疗', ['genetics', 'gland_imaging', 'regimen_plan']],
    ['care', '专科随访与专护', ['pheo_safety', 'calcium_pth', 'ret_tki_safety', 'gep_pituitary']],
    ['trials', '临床研究', ['match', 'search', 'saved']],
    ['records', '资料与报告', ['docs', 'mineru', 'candidates']],
    ['visits', '复诊与私密', ['prep', 'feelings', 'hospitals']],
    ['settings', '本机设置', ['workspace', 'mineru', 'snapshot']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '近期变动与围术期安全预警',
    cards: '4 组 8 项翻转卡',
    table: '完整激素与标志物明细表',
    manage: '录入与指标管理',
    chart: '多指标一图秀',
    tracks: '多腺体随访节点轨',
    genetics: 'MEN1/MEN2 胚系基因与 ATA 分类原话',
    gland_imaging: '多腺体影像与核医学 PET',
    regimen_plan: '手术 / 塞普替尼 / 兰瑞肽 / PRRT 历程',
    pheo_safety: '嗜铬细胞瘤排查与术前 α 阻滞铁律',
    calcium_pth: '甲状旁腺与血钙稳态专护',
    ret_tki_safety: 'RET 抑制剂与 MKI 血压/肝酶/QTc',
    gep_pituitary: 'MEN1 胃肠胰 NET / 垂体与家系筛查',
    match: '三要素与粗筛匹配',
    search: '全库快照检索',
    saved: '已收藏试验',
    docs: '资料库与报告原文',
    mineru: 'MinerU 文档解析',
    candidates: '待核对候选队列',
    prep: '复诊问题与导出',
    feelings: '私密记录区',
    hospitals: '就诊医院与 MDT 团队',
    workspace: '本机安全资料目录',
    snapshot: '临床试验快照状态'
  }

  /* 全量叶子路由清单（供 scripts/check-probe-coverage.mjs 校验） */
  var ROUTES = [
    'dashboard/overview',
    'dashboard/alerts',
    'metrics/cards',
    'metrics/table',
    'metrics/manage',
    'timeline/chart',
    'timeline/tracks',
    'treatment/genetics',
    'treatment/gland_imaging',
    'treatment/regimen_plan',
    'care/pheo_safety',
    'care/calcium_pth',
    'care/ret_tki_safety',
    'care/gep_pituitary',
    'trials/match',
    'trials/search',
    'trials/saved',
    'records/docs',
    'records/mineru',
    'records/candidates',
    'visits/prep',
    'visits/feelings',
    'visits/hospitals',
    'settings/workspace',
    'settings/mineru',
    'settings/snapshot'
  ]

  var $ = function (s, root) { return (root || document).querySelector(s) }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec === 0 ? String(Math.round(n)) : n.toFixed(dec == null ? 1 : dec)
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00')
    var b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  /* 三出口私密隔离唯一过滤函数（看板摘要 / 复诊导出 / AI 上下文共用） */
  function filterPublicRecords(rows) {
    return (rows || []).filter(function (row) {
      return !row.private && !row.is_private
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [
      prof.feelings, prof.labs, prof.pheoSafetyLogs, prof.calciumParathyroidLogs,
      prof.retTkiSafetyLogs, prof.gepPituitaryLogs, prof.visitPrep, prof.reports, prof.docs
    ]
    var n = 0
    buckets.forEach(function (list) {
      (list || []).forEach(function (item) {
        if (item && (item.private || item.is_private)) n++
      })
    })
    return n
  }

  var HOME_EXACT_RE = /^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i
  var FORBIDDEN_DIR_RE = /((Desktop|桌面)$|(Downloads?|下载(夹)?)$|^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/))/i
  function isForbiddenDir(dir) {
    var clean = String(dir || '').trim()
    if (!clean) return true
    return HOME_EXACT_RE.test(clean) || FORBIDDEN_DIR_RE.test(clean)
  }

  var state = {
    profileId: '',
    page: 'dashboard',
    sub: {},
    theme: 'healing-paper',
    largeFont: false,
    range: 'all',
    zoom: 100,
    sel: ['CALCITONIN', 'CEA', 'PTH', 'PLASMA_FMN'],
    showEpisodes: true,
    flipped: {},
    pinnedPoint: null,
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null,
    trialSnapshotTotal: null,
    dataRoot: '',
    mineruConfigured: false,
    mineruMasked: '',
    mineruJobs: [],
    mineruCandidates: [
      { id: 'cand-1', target: 'lab', metricKey: 'CALCITONIN', date: '2026-11-20', value: 26.8, unit: 'pg/mL', source: '内分泌肿瘤复查化验单.pdf', note: '待人工核对后写入本机库' },
      { id: 'cand-2', target: 'lab', metricKey: 'PLASMA_FMN', date: '2026-11-20', value: 44.2, unit: 'pg/mL', source: '血浆游离甲氧基肾上腺素LC-MS报告.pdf', note: '待核对同院同法' }
    ]
  }

  function data() { return global.DEMO_DATA || { TODAY: '2026-11-25', METRIC_GROUPS: [], METRIC_DEFS: [], TRIAL_SAMPLES: [], profiles: [] } }
  function profiles() { return data().profiles || [] }
  function curProfile() {
    var list = profiles()
    return list.find(function (p) { return p.id === state.profileId }) || list[0] || null
  }
  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricByKey(k) { return metricDefs().find(function (m) { return m.key === k }) || null }
  function curSub(pageId) {
    var def = PAGES.find(function (p) { return p[0] === pageId })
    if (!def) return ''
    var subs = def[2] || []
    return state.sub[pageId] && subs.indexOf(state.sub[pageId]) >= 0 ? state.sub[pageId] : (subs[0] || '')
  }

  function apiUrl(path) {
    var base = typeof global.MEN_API_BASE === 'string' ? global.MEN_API_BASE : ''
    return base + path
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function sendDraftToAgent(text) {
    var clean = String(text || '').trim()
    if (!clean) return
    if (global.parent && global.parent !== global) {
      global.parent.postMessage({ type: 'men:agent-draft', prompt: clean }, global.location.origin)
      toast('已将脱敏复诊草稿送到右侧 AI 对话框（仅填入不自动发送）')
      return
    }
    var pane = $('#agent-pane')
    var inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) {
      inp.value = clean
      inp.focus()
    }
    toast('已填入演示 AI 输入框（私密记录已自动过滤）')
  }

  function labsFor(prof, key, rangeKey) {
    var rows = filterPublicRecords(prof.labs).filter(function (r) {
      return r.metricKey === key && r.value != null && isFinite(Number(r.value))
    }).sort(function (a, b) {
      return String(a.date || '').localeCompare(String(b.date || ''))
    })
    if (!rangeKey || rangeKey === 'all') return rows
    var today = data().TODAY || '2026-11-25'
    var days = rangeKey === '3m' ? 92 : (rangeKey === '6m' ? 185 : 366)
    return rows.filter(function (r) {
      var d = dayDiff(r.date, today)
      return d == null || d <= days
    })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[Math.min(pts.length - 1, i + 2)]
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' +
        cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' +
        p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    var list = profiles()
    if (!sel) return
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + (p.isDemo ? '' : '（自建）') + '</option>'
    }).join('')
    var prof = curProfile()
    if (prof) {
      sel.value = prof.id
      if (meta) meta.textContent = prof.tag || '多发性内分泌腺瘤病随访档案'
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p) {
      var active = state.page === p[0]
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(p[0]) + '">' +
        '<span>' + esc(p[1]) + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var def = PAGES.find(function (p) { return p[0] === state.page }) || PAGES[0]
    var sub = curSub(def[0])
    var pt = $('#page-title')
    var ps = $('#page-sub')
    var st = $('#subtabs')
    if (pt) pt.textContent = def[1]
    if (ps) ps.textContent = SUB_LABELS[sub] || ''
    if (st) {
      st.innerHTML = (def[2] || []).map(function (s) {
        var on = s === sub
        return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="subtab' + (on ? ' active' : '') + '" data-sub="' + esc(s) + '">' + esc(SUB_LABELS[s] || s) + '</button>'
      }).join('')
    }
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'PLASMA_FMN') {
      badge = latest.value > 145 ? '<span class="tag warn">超参考上限 · 术前必先排查</span>' : '<span class="tag ok">正常 · 排查阴性</span>'
    } else if (latest && def.key === 'CORRECTED_CA') {
      badge = (latest.value > 2.55 || latest.value < 2.15) ? '<span class="tag warn">血钙偏离关注</span>' : '<span class="tag ok">参考窗内</span>'
    } else if (latest && def.key === 'CALCITONIN') {
      badge = latest.value > 10 ? '<span class="tag">C 细胞标志物追踪</span>' : '<span class="tag ok">低位平稳</span>'
    } else if (latest && def.key === 'PTH') {
      badge = latest.value > 65 ? '<span class="tag warn">高于 65 关注</span>' : '<span class="tag ok">参考窗内</span>'
    } else if (latest && def.key === 'CGA') {
      badge = latest.value > 100 ? '<span class="tag">需核 PPI 干扰</span>' : '<span class="tag ok">参考窗内</span>'
    }

    var spark = ''
    if (rows.length >= 2) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><circle cx="90" cy="20" r="4" fill="' + esc(def.color) + '"/></svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(def.shortTitle) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refNote) + (def.ctcaeTerm ? ' · ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-25'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var publicLabs = filterPublicRecords(prof.labs)
    var ctn = labsFor(prof, 'CALCITONIN', 'all').pop()
    var cea = labsFor(prof, 'CEA', 'all').pop()
    var pth = labsFor(prof, 'PTH', 'all').pop()
    var ca = labsFor(prof, 'CORRECTED_CA', 'all').pop()
    var fmn = labsFor(prof, 'PLASMA_FMN', 'all').pop()
    var gen = prof.genetics || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answered })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>近期变动与围术期安全预警</h2><p>仅汇总非私密客观记录；任何 MEN2 手术或分娩前必须先查血/尿甲氧基肾上腺素排除嗜铬细胞瘤</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>胚系基因与 ATA 分类原话</span><strong>' + esc(gen.subtypeLabel || '待补充') + '</strong><small>' + esc(gen.ataTierText || '病历原文照录 · 系统不推算') + '</small></div>' +
          '<div class="stat-box"><span>降钙素 Ctn / CEA</span><strong>' + (ctn ? fmtNum(ctn.value, 1) + ' pg/mL' : '—') + '</strong><small>癌胚抗原 CEA：' + (cea ? fmtNum(cea.value, 1) + ' ng/mL' : '—') + '</small></div>' +
          '<div class="stat-box"><span>血浆游离 MNs / 校正血钙</span><strong>' + (fmn ? fmtNum(fmn.value, 1) + ' pg/mL' : '—') + '</strong><small>校正血钙：' + (ca ? fmtNum(ca.value, 2) + ' mmol/L' : '—') + '</small></div>' +
        '</div>' +
        '<div class="quote-box"><strong>围术期第一安全铁律提醒：</strong>拟行甲状腺、甲状旁腺或其他手术/分娩前，必先完成血浆游离 MN/NMN 或 24h 尿 MNs 排查；确诊嗜铬细胞瘤须经 7–14 天 α 受体阻滞剂准备并优先切除，未充分 α 阻滞前严禁单用 β 阻滞剂。</div>' +
        '<h3 class="sub-h3">待问门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (v) {
          return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var cards = ['CALCITONIN', 'CEA', 'PTH', 'CORRECTED_CA'].map(function (k) {
      var def = metricByKey(k)
      return def ? metricCardHtml(prof, def) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="pill-tag">' + esc(gen.subtypeLabel || '多发性内分泌腺瘤病 MEN1/MEN2') + '</span>' +
          '<h2>' + esc(prof.name) + ' · ' + esc(prof.tag || '个人随访档案') + '</h2>' +
          '<p class="hero-lead">' + esc(prof.headline || '已建立本机随访档案，可录入降钙素、CEA、PTH、校正血钙、甲氧基肾上腺素及手术/靶向历程。') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录激素/化验</button>' +
          '<button type="button" class="btn-ghost" data-open="report">查看基因/随访报告</button>' +
          '<button type="button" class="btn-ghost" data-open="labs">监测明细</button>' +
          '<button type="button" class="btn-ghost" data-open="chart">全屏一图秀</button>' +
          '<button type="button" class="btn-ghost" data-action="go-page" data-to="timeline">查看一图秀</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="stat-box"><span>距离' + esc(prof.anchorLabel || '建档锚点') + '</span><strong>' + (anchorDays != null ? anchorDays + ' 天' : '—') + '</strong><small>' + esc(prof.anchorDate || '未设锚点') + '</small></div>' +
        '<div class="stat-box"><span>公开监测条数</span><strong>' + publicLabs.length + ' 条</strong><small>私密记录已隔离（' + privCount + ' 条）</small></div>' +
        '<div class="stat-box"><span>降钙素 / 血浆游离 MNs</span><strong>' + (ctn ? fmtNum(ctn.value, 1) + ' · ' : '— · ') + (fmn ? fmtNum(fmn.value, 1) + ' pg/mL' : '—') + '</strong><small>PTH ' + (pth ? fmtNum(pth.value, 1) + ' pg/mL' : '—') + ' · 钙 ' + (ca ? fmtNum(ca.value, 2) : '—') + '</small></div>' +
        '<div class="stat-box"><span>已收藏试验</span><strong>' + (prof.savedTrials || []).length + ' 项</strong><small>登记状态未核实</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card"><div class="card-head"><div><h2>核心 4 项快速状态卡（点击可 3D 翻转）</h2><p>完整 4 组 8 项请在「核心指标」查看</p></div>' +
    '<button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 8 项 →</button></div>' +
    '<div class="cards-grid">' + cards + '</div></section>'
  }

  function renderMetrics(prof, sub) {
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''))
      })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>完整激素、肿瘤标志物与血钙监测明细表</h2><p>仅显示公开记录；不同 carePhase / method / org 不跨组合并</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入新监测</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>分轨阶段</th><th>方法/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var def = metricByKey(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td>' + esc(def ? def.shortTitle : r.metricKey) + '</td><td><b>' + fmtNum(r.value, def ? def.decimals : 1) + '</b> ' + esc(r.unit || '') + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + ' ' + (r.org || '')) + '</td><td>' + esc(r.note || '') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无监测记录</td></tr>') +
        '</tbody></table></div></section>'
    }

    if (sub === 'manage') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>录入与指标管理</h2><p>新增降钙素/CEA/PTH/血钙/甲氧基肾上腺素/PRL/CgA 化验，或登记嗜铬细胞瘤与靶向安全日志</p></div></div>' +
        '<div class="grid-3">' +
          '<button type="button" class="action-tile" data-action="add-lab"><strong>＋ 录入内分泌化验指标</strong><span>降钙素、CEA、PTH、校正血钙、血/尿 MNs、PRL、CgA</span></button>' +
          '<button type="button" class="action-tile" data-action="add-pheo"><strong>＋ 记录嗜铬细胞瘤排查</strong><span>血压心率、术前 α 阻滞剂准备与 β 阻滞红线核对</span></button>' +
          '<button type="button" class="action-tile" data-action="add-calcium"><strong>＋ 记录血钙与甲旁腺随访</strong><span>校正血钙、PTH、术后低钙麻木与补钙/骨化三醇方案</span></button>' +
        '</div>' +
      '</section>'
    }

    var groupDescs = {
      mtc_axis: '甲状腺髓样癌（MTC）C 细胞双标志物，联合追踪倍增时间（DT）及 RET 靶向治疗生化反应',
      parathyroid_axis: '贯穿 MEN1/MEN2A 术前高钙防结石与颈部术后低钙手足抽搐监测全周期',
      pheo_axis: '任何 MEN2 手术或分娩前必查门禁；LC-MS/MS 血浆游离 MNs 与 24h 尿 MNs 互证',
      men1_pituitary_net_axis: 'MEN1 垂体泌乳素/IGF-1 与胃肠胰 NET 嗜铬粒蛋白 A（注意排查 PPI 假阳性干扰）'
    }

    return (data().METRIC_GROUPS || []).map(function (g) {
      var defs = metricDefs().filter(function (m) { return m.category === g.key })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>' + esc(groupDescs[g.key] || '') + '</p></div></div>' +
        '<div class="cards-grid">' + defs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')
  }

  function swimColor(kind) {
    if (kind === 'adrenalectomy') return '#b36b12'
    if (kind === 'thyroidectomy' || kind === 'parathyroidectomy') return '#0c596e'
    if (kind === 'selpercatinib' || kind === 'pralsetinib') return '#0e7490'
    if (kind === 'vandetanib' || kind === 'cabozantinib') return '#c05621'
    if (kind === 'ssa_lanreotide' || kind === 'octreotide_lar') return '#1d8a72'
    if (kind === 'everolimus' || kind === 'sunitinib' || kind === 'prrt_lu177') return '#6d5aa6'
    return '#4f6b82'
  }

  function renderOneChart(prof) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-25']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 310
    var padL = 46, padR = 58, padT = 64, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 2) * 20
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cde4e9" stroke-dasharray="2,3"/>'
    }).join('')

    var endLabels = []
    var curvesHtml = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return ''
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      var pathEl = ''
      if (pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4.5" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(def.shortTitle + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endLabels.push({ x: lastPt.x + 8, y: lastPt.y + 3.5, color: def.color, text: fmtNum(lastPt.row.value, def.decimals) })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    endLabels.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endLabels.length; ei++) {
      if (endLabels[ei].y - endLabels[ei - 1].y < 13) endLabels[ei].y = endLabels[ei - 1].y + 13
    }
    var maxLblY = H - padB - 2
    for (var ej = endLabels.length - 1; ej >= 0; ej--) {
      if (endLabels[ej].y > maxLblY) endLabels[ej].y = maxLblY
      if (ej > 0 && endLabels[ej].y - endLabels[ej - 1].y < 13) endLabels[ej - 1].y = endLabels[ej].y - 13
    }
    var endLabelsHtml = '<g class="end-labels">' + endLabels.map(function (lb) {
      return '<text x="' + lb.x.toFixed(1) + '" y="' + lb.y.toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(lb.color) + '">' + esc(lb.text) + '</text>'
    }).join('') + '</g>'

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#4d6f79" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          var color = swimColor(t.courseKind)
          return '<span><i style="background:' + color + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(d.shortTitle) + '</span>' +
      '</label>'
    }).join('')

    var pinBox = ''
    if (state.pinnedPoint) {
      var pp = state.pinnedPoint
      pinBox = '<div class="pin-box"><strong>已固定点位：' + esc(pp.title) + '</strong> · ' + esc(pp.date) + ' · <b>' + esc(pp.value) + ' ' + esc(pp.unit) + '</b>（' + esc(pp.org || '检验科') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原始报告</button></div>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标病情一图秀</h2><p>各指标按全期范围独立归一化（0–100% 相对走势），顶部泳道展示保留皮质肾上腺切除 / 甲状腺全切 / 塞普替尼 / 兰瑞肽等治疗历程</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="多发性内分泌腺瘤病多指标一图秀">' +
        swimHtml + gridHtml + curvesHtml + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 每条数值线按该指标全期范围独立归一化（0–100%），不代表不同指标数值可比；点击圆点可固定查看来源</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTimeline(prof, sub) {
    if (sub === 'tracks') {
      var imgs = prof.glandImaging || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>多腺体影像与随访节点轨</h2><p>汇总颈部超声、肾上腺 CT/MRI、垂体 MRI、胰腺 MRI 与 68Ga-DOTATATE PET/CT 关键随访节点</p></div></div>' +
        '<ul class="list">' + (imgs.map(function (im) {
          return '<li><div><strong>' + esc(im.assessedOn) + ' · ' + esc(im.modalityLabel) + '（' + esc(im.targetGland) + '）</strong><small>' + esc(im.imagingNoteVerbatim || im.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无影像节点记录</li>') + '</ul>' +
      '</section>'
    }
    return renderOneChart(prof)
  }

  function renderTreatment(prof, sub) {
    var gen = prof.genetics || {}
    var addBtn = '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button>'

    if (sub === 'genetics') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MEN1 / MEN2 胚系基因与 ATA 2015 分类原话</h2><p>仅照录基因检测报告的 RET/MEN1 外显子密码子、ATA 风险分类与家系级联筛查原文，工作台绝不推算</p></div>' + addBtn + '</div>' +
        '<div class="kv-grid">' +
          '<div><span>MEN 临床与分子亚型</span><strong>' + esc(gen.menSyndromeType || '待补充') + '</strong></div>' +
          '<div><span>胚系致病基因</span><strong>' + esc(gen.germlineGene || '待补充') + '</strong></div>' +
          '<div><span>外显子与密码子位点</span><strong>' + esc(gen.mutationExonCodon || '待补充') + '</strong></div>' +
          '<div><span>ATA 2015 RET 分类原话</span><strong>' + esc(gen.ataTierText || '不适用 / 待补充') + '</strong></div>' +
          '<div><span>甲状腺切除与替代状态</span><strong>' + esc(gen.thyroidectomyStatusText || '待补充') + '</strong></div>' +
          '<div><span>术前嗜铬细胞瘤排查状态</span><strong>' + esc(gen.pheoScreenStatusText || '待核对') + '</strong></div>' +
        '</div>' +
        '<div class="quote-box"><strong>受累靶腺体矩阵：</strong>' + esc(gen.involvedGlandsText || '待登记') + '<br><strong>家系级联筛查与遗传咨询：</strong>' + esc(gen.familyCascadeText || '待登记') + '</div>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    if (sub === 'gland_imaging') {
      var list = prof.glandImaging || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>多腺体影像与核医学 PET 随访记录</h2><p>记录颈部超声、肾上腺 CT/MRI、垂体 MRI、胰腺多期 MRI 与 68Ga-DOTATATE PET/CT 报告原话，不作自动判定</p></div>' + addBtn + '</div>' +
        '<ul class="list">' + (list.map(function (im) {
          return '<li><div><strong>' + esc(im.assessedOn) + ' · ' + esc(im.modalityLabel) + ' · ' + esc(im.targetGland) + (im.lesionSizeMm != null ? '（靶病灶 ' + im.lesionSizeMm + ' mm）' : '') + '</strong>' +
            '<small>' + esc(im.sstrUptakeText || '') + ' · ' + esc(im.imagingNoteVerbatim || '') + ' · ' + esc(im.scanOrg || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无多腺体影像记录</li>') + '</ul>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>手术、RET 靶向、生长抑素与 PRRT 治疗历程</h2><p>记录保留皮质肾上腺切除、预防性/治疗性甲状腺全切、甲状旁腺 3.5 腺体次全切、塞普替尼/普拉替尼/凡德他尼、兰瑞肽/依维莫司与 177Lu-DOTATATE PRRT，自动同步一图秀泳道</p></div>' + addBtn + '</div>' +
      '<div class="quote-box"><strong>围术期最高安全红线：</strong>任何 MEN2 患者在行甲状腺、甲状旁腺或其他手术/分娩前，必先排查血/尿甲氧基肾上腺素排除嗜铬细胞瘤；确诊合并者须经 7–14 天 α 阻滞准备后优先行肾上腺手术，未充分 α 阻滞前严禁单用 β 阻滞剂。</div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || t.courseKind) + '</span>' +
          '<small>' + esc(t.startDate) + (t.endDate ? ' ～ ' + esc(t.endDate) : ' 至今') + ' · ' + esc(t.regimenText || '') + ' · ' + esc(t.org || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗事件，点击右上角或底部按钮新增</li>') + '</ul>' +
      '<div class="quote-box"><strong>医生行动计划（原话照录）：</strong>' + esc(prof.actionPlan || '尚未录入医生行动计划原文') + '</div>' +
      '<div class="card-foot-actions">' + addBtn + '</div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'calcium_pth') {
      var cas = filterPublicRecords(prof.calciumParathyroidLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>甲状旁腺与血钙稳态专护</h2><p>追踪白蛋白校正血钙、PTH、术前高钙防结石与术后低钙手足口周麻木/骨饥饿综合征</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-calcium">＋ 记录血钙/甲旁腺</button></div>' +
        '<ul class="list">' + (cas.map(function (ca) {
          var warn = ca.tetanyNumbnessFlag || (ca.correctedCaMmol != null && (ca.correctedCaMmol > 2.60 || ca.correctedCaMmol < 2.05))
          return '<li><div><strong>' + esc(ca.loggedOn) + ' · 校正血钙 ' + fmtNum(ca.correctedCaMmol, 2) + ' mmol/L · PTH ' + fmtNum(ca.pthPgMl, 1) + ' pg/mL</strong> <span class="tag ' + (warn ? 'warn' : 'ok') + '">' + (ca.tetanyNumbnessFlag ? '低钙麻木关注' : (warn ? '血钙偏离关注' : '钙磷平稳')) + '</span>' +
            '<small>' + esc(ca.supplementRegimen || '') + ' · ' + esc(ca.kidneyBoneNote || '') + ' · ' + esc(ca.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无血钙与甲旁腺日志</li>') + '</ul></section>'
    }

    if (sub === 'ret_tki_safety') {
      var tks = filterPublicRecords(prof.retTkiSafetyLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>RET 抑制剂与多靶点 TKI 安全监测</h2><p>塞普替尼/普拉替尼/凡德他尼/卡博替尼用药期规律监测居家血压、肝酶 ALT、心电图 QTcF（>500ms 暂停警示）及肺部/消化道反应</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-ret-safety">＋ 记录靶向安全</button></div>' +
        '<ul class="list">' + (tks.map(function (tk) {
          var warn = tk.adverseAlertFlag || (tk.qtcMs != null && tk.qtcMs >= 480) || (tk.altVal != null && tk.altVal > 40)
          return '<li><div><strong>' + esc(tk.assessedOn) + ' · ' + esc(tk.regimenDrugText || '靶向安全随访') + ' · QTc ' + esc(tk.qtcMs != null ? tk.qtcMs + 'ms' : '—') + ' / ALT ' + fmtNum(tk.altVal, 0) + ' / 血压 ' + esc(tk.homeBpText || '—') + '</strong> <span class="tag ' + (warn ? 'warn' : 'ok') + '">' + (warn ? '指标/反应关注' : '耐受平稳') + '</span>' +
            '<small>' + esc(tk.doseHoldNote || '') + ' · ' + esc(tk.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无靶向药物安全日志</li>') + '</ul></section>'
    }

    if (sub === 'gep_pituitary') {
      var gps = filterPublicRecords(prof.gepPituitaryLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MEN1 胃肠胰 NET / 垂体与家系级联筛查</h2><p>追踪泌乳素/IGF-1、CgA（核对 PPI 停药排除假阳性）、兰瑞肽胆囊与血糖、以及子代/同胞单一位点基因验证进度</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-gep">＋ 记录胃肠胰/家系</button></div>' +
        '<ul class="list">' + (gps.map(function (gp) {
          return '<li><div><strong>' + esc(gp.loggedOn) + ' · PRL/IGF-1 ' + fmtNum(gp.prlOrIgf1Val, 1) + ' / CgA ' + fmtNum(gp.cgaVal, 1) + ' ng/mL</strong> <span class="tag ok">多腺体随访</span>' +
            '<small>PPI 核对：' + esc(gp.ppiWashoutNote || '—') + ' · ' + esc(gp.ssaMtorNote || '') + ' · 家系：' + esc(gp.familyCascadeNote || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无胃肠胰与垂体随访日志</li>') + '</ul></section>'
    }

    var phs = filterPublicRecords(prof.pheoSafetyLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>嗜铬细胞瘤排查与术前 α 受体阻滞剂准备日志</h2><p>围术期第一铁律：任何颈部/非肾上腺手术或分娩前必查血/尿 MNs；未充分 α 阻滞（7–14天+扩容）前严禁单用 β 阻滞剂</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-pheo">＋ 记录嗜铬排查</button></div>' +
      '<ul class="list">' + (phs.map(function (ph) {
        var cls = (ph.paroxysmalFlag || !ph.betaGuardConfirmed) ? 'warn' : 'ok'
        return '<li><div><strong>' + esc(ph.loggedOn) + ' · 血压 ' + esc(ph.bpSystolic != null ? ph.bpSystolic + '/' + (ph.bpDiastolic || '—') + ' mmHg' : '—') + ' · 心率 ' + esc(ph.heartRateBpm != null ? ph.heartRateBpm + ' 次/分' : '—') + '</strong> <span class="tag ' + cls + '">' + (ph.paroxysmalFlag ? '阵发症状关注' : '排查/阻滞平稳') + '</span>' +
          '<small>' + esc(ph.alphaBlockerNote || '') + ' · ' + esc(ph.preopClearanceNote || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无嗜铬细胞瘤排查日志</li>') + '</ul></section>'
  }

  function renderTrials(prof, sub) {
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var total = state.trialSnapshotTotal || (data().TRIAL_SNAPSHOT_META && (data().TRIAL_SNAPSHOT_META.total || data().TRIAL_SNAPSHOT_META.totalCount)) || records.length
    var meta = data().TRIAL_SNAPSHOT_META || { snapshotDate: '2026-11-25' }
    var gen = prof.genetics || {}
    var defaultSubtype = prof.id === 'men-b' ? 'men1_gep_pit' : 'men2_ret_mtc'
    var prefs = {
      type: state.trialType,
      region: state.trialRegion,
      subtype: state.trialSubtype === 'all' ? defaultSubtype : state.trialSubtype
    }
    var kw = String(state.trialKw || '').trim().toLowerCase()
    var savedSet = new Set(prof.savedTrials || [])

    var list = records.map(function (r) {
      var evalItems = global.MenTrialMatch ? global.MenTrialMatch.items(r, prefs) : []
      var sc = global.MenTrialMatch ? global.MenTrialMatch.score(evalItems) : { pct: null, ok: 0, m: 0, unknown: 1, tier: '需补充信息', reason: '' }
      return { r: r, items: evalItems, sc: sc }
    })

    if (sub === 'saved') {
      list = list.filter(function (x) { return savedSet.has(x.r.nctId) })
    }
    if (kw) {
      list = list.filter(function (x) {
        var hay = (x.r.nctId + ' ' + (x.r.title || '') + ' ' + (x.r.fullTitle || '') + ' ' + (x.r.conditions || []).join(' ') + ' ' + (x.r.interventions || []).join(' ')).toLowerCase()
        return hay.indexOf(kw) >= 0
      })
    }

    var toolbar = '<div class="toolbar">' +
      '<input id="trial-kw" type="search" value="' + esc(state.trialKw) + '" placeholder="检索 NCT 号 / 药物（如 RET、Selpercatinib、MEN1、MTC、Anlotinib）">' +
      '<select id="trial-type" aria-label="研究类型">' +
        '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
        '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
        '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
      '</select>' +
      '<select id="trial-region" aria-label="地区偏好">' +
        '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全球研究中心</option>' +
        '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先中国/港澳台中心</option>' +
      '</select>' +
      '<select id="trial-subtype" aria-label="临床情景">' +
        '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>按档案情景（' + esc(gen.subtypeLabel || 'MEN1/MEN2') + '）</option>' +
        '<option value="men2_ret_mtc"' + (state.trialSubtype === 'men2_ret_mtc' ? ' selected' : '') + '>MEN2 / RET 突变甲状腺髓样癌（MTC）</option>' +
        '<option value="men1_gep_pit"' + (state.trialSubtype === 'men1_gep_pit' ? ' selected' : '') + '>MEN1 / 胃肠胰 NET / 甲状旁腺与垂体</option>' +
        '<option value="men_pheo_prrt"' + (state.trialSubtype === 'men_pheo_prrt' ? ' selected' : '') + '>嗜铬细胞瘤 / 177Lu-DOTATATE PRRT 核素</option>' +
      '</select>' +
    '</div>'

    var cards = list.map(function (entry) {
      var r = entry.r
      var sc = entry.sc
      var isSaved = savedSet.has(r.nctId)
      var scoreCls = sc.pct == null ? 'yellow' : (sc.pct >= 75 ? '' : (sc.pct === 0 ? 'rose' : 'yellow'))
      var pctText = sc.pct == null ? '—' : (sc.pct + '%')
      var stars = sc.pct == null ? '需补充' : (sc.pct >= 75 ? '★★★' : (sc.pct >= 40 ? '★★☆' : '☆☆☆'))
      var evHtml = entry.items.map(function (it) {
        return '<li><span class="ev-st">' + esc(it.state) + '</span><div><strong>' + esc(it.label) + '</strong><small>' + esc(it.got) + '</small></div></li>'
      }).join('')
      var purposeTxt = r.purposeSummary || r.purpose || ('评估 ' + ((r.interventions && r.interventions.length) ? r.interventions.join(' / ') : '研究干预方案') + ' 在多发性内分泌腺瘤病（MEN1/MEN2）及相关内分泌肿瘤中的安全性与临床结局（以官方登记页为准）')
      var routeTxt = r.routeSummary || r.route || (r.rawStudyType === 'OBSERVATIONAL' ? '非干预性随访观察与内分泌生化常规评估' : '见官方登记页给药途径说明（口服靶向/深部皮下注射/静脉核素/微创介入等）')
      var regTxt = r.regimenSummary || r.regimenAndKeyCriteria || ('干预/药物：' + ((r.interventions && r.interventions.length) ? r.interventions.join('、') : '见原登记页') + '；具体入排标准见下方三态证据链')

      return '<article class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(r.nctId) + '</span>' +
            '<span class="tag">' + esc(r.overallStatus || r.status || '未知') + ' · 未核实</span>' +
            (r.hasChinaSite ? '<span class="tag ok">含中国中心</span>' : '') +
            '<button type="button" class="btn-mini" data-toggle-trial="' + esc(r.nctId) + '">' + (isSaved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>' +
          '<h3>' + esc(r.title || r.fullTitle) + '</h3>' +
          '<div class="trial-three-elements">' +
            '<div><strong>① 研究目的</strong><p>' + esc(purposeTxt) + '</p></div>' +
            '<div><strong>② 给药方式</strong><p>' + esc(routeTxt) + '</p></div>' +
            '<div><strong>③ 用药方案与关键入排</strong><p>' + esc(regTxt) + '</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
        '</div>' +
        '<div class="tc-score ' + scoreCls + '">' +
          '<small>登记字段符合度</small>' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>' + esc(stars + ' · ' + sc.tier) + '</small>' +
          '<small>' + esc(sc.ok + ' / ' + sc.m + ' 项对得上') + '</small>' +
          '<small>待确认 ' + esc(sc.unknown) + ' 项</small>' +
          '<small>不是入组资格 · 未核实</small>' +
        '</div>' +
      '</article>'
    }).join('') || '<p class="muted">当前筛选条件下暂无匹配记录（快照共 ' + total + ' 条）。</p>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多发性内分泌腺瘤病（MEN1/MEN2）临床试验快照对账</h2><p>快照 ' + esc(meta.snapshotDate) + ' · 库内共 ' + esc(total) + ' 条（展示当前列表 ' + records.length + ' 条）· 登记状态未核实，不是入组资格，严格排除健康人群/预防性疫苗试验</p></div></div>' +
      toolbar +
      '<div class="trial-list">' + cards + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 文档解析闭环</h2><p>上传胚系 RET/MEN1 基因报告、降钙素/CEA/PTH/血钙/甲氧基肾上腺素化验单及影像 PDF，抽取后进入待核对候选队列，人工确认才落库</p></div></div>' +
        '<p class="muted">当前 Token 状态：' + (state.mineruConfigured ? '已配置（' + esc(state.mineruMasked) + '）' : '未配置（可在「本机设置 → MinerU 文档解析」保存）') + '</p>' +
        '<div class="toolbar">' +
          '<input type="file" id="mineru-file" accept=".pdf,.png,.jpg,.jpeg">' +
          '<button type="button" class="btn-primary" data-action="mineru-demo">模拟解析示例报告</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'candidates') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>待核对候选队列（' + state.mineruCandidates.length + ' 条）</h2><p>事实四层分离：未点击「核对采用」前不进入正式监测表</p></div></div>' +
        '<ul class="list">' + (state.mineruCandidates.map(function (c) {
          return '<li><div><strong>' + esc(c.date) + ' · ' + esc(c.metricKey) + ' = ' + esc(c.value) + ' ' + esc(c.unit) + '</strong><small>来源：' + esc(c.source) + ' · ' + esc(c.note) + '</small></div>' +
            '<button type="button" class="btn-primary" data-adopt-cand="' + esc(c.id) + '">核对采用</button></li>'
        }).join('') || '<li class="muted">候选队列已全部核对完毕</li>') + '</ul></section>'
    }
    var reps = filterPublicRecords(prof.reports)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>资料库与报告原文</h2><p>点击可查看全页报告原文（私密报告已隔离）</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-report">＋ 登记报告</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag">' + esc(r.sourceState || r.kind) + '</span>' +
          '<small>' + esc(r.reportedOn || '') + ' · ' + esc(r.keyFinding || '') + '</small></div>' +
          '<button type="button" class="btn-ghost" data-view-report="' + esc(r.id) + '">查看原文</button></li>'
      }).join('') || '<li class="muted">暂无公开报告</li>') + '</ul></section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card priv-card">' +
        '<div class="card-head"><div><h2>私密记录区（三出口严格隔离）</h2><p>此区记录默认 is_private=1，绝不进入看板摘要、复诊导出或 AI 对话草稿</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.notedOn) + ' · ' + esc(f.topic || '私密随笔') + '</strong> <span class="tag priv">仅本机可见</span>' +
            '<p>' + esc(f.body) + '</p></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul></section>'
    }
    if (sub === 'hospitals') {
      var hosps = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与 MDT 多学科随访团队</h2><p>记录内分泌科、甲状腺外科、泌尿外科、胰腺外科、神经外科与核医学科复诊信息</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 添加医院</button></div>' +
        '<ul class="list">' + (hosps.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + ' · ' + esc(h.contact || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院登记</li>') + '</ul></section>'
    }
    var preps = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>复诊问题清单与脱敏导出</h2><p>已自动排除全部私密记录（filterPublicRecords）</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="add-prep">＋ 添加问题</button>' +
        '<button type="button" class="btn-ghost" data-action="draft-visit">送到 AI 整理</button>' +
      '</div></div>' +
      '<ul class="list">' + (preps.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无待问问题</li>') + '</ul></section>'
  }

  function renderSettings(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 接口配置</h2><p>Token 仅保存在本机 0600 密钥文件，不上传第三方</p></div></div>' +
        '<div class="toolbar">' +
          '<input id="mineru-token-input" type="password" placeholder="粘贴 MinerU API Token">' +
          '<button type="button" class="btn-primary" data-action="save-mineru">保存 Token</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'snapshot') {
      var meta = data().TRIAL_SNAPSHOT_META || {}
      return '<section class="card">' +
        '<div class="card-head"><div><h2>临床试验快照状态</h2><p>离线快照来源与条数说明</p></div></div>' +
        '<div class="kv-grid">' +
          '<div><span>快照日期</span><strong>' + esc(meta.snapshotDate || '2026-11-25') + '</strong></div>' +
          '<div><span>去重入库条数</span><strong>' + esc(state.trialSnapshotTotal || meta.total || 51) + ' 条</strong></div>' +
          '<div><span>数据源</span><strong>' + esc(meta.source || 'ClinicalTrials.gov API v2') + '</strong></div>' +
          '<div><span>说明</span><strong>登记状态未核实 · 以官方登记页为准</strong></div>' +
        '</div>' +
      '</section>'
    }
    return '<section class="card">' +
      '<div class="card-head"><div><h2>本机安全资料目录</h2><p>严禁选择用户主目录、桌面、下载文件夹或系统临时目录</p></div></div>' +
      '<div class="toolbar">' +
        '<input id="data-root-input" type="text" value="' + esc(state.dataRoot || '') + '" placeholder="/Users/你的名字/Documents/men-workbench-data">' +
        '<button type="button" class="btn-primary" data-action="save-root">保存目录</button>' +
      '</div>' +
    '</section>'
  }

  function render() {
    var prof = curProfile()
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var main = $('#main')
    if (!main || !prof) return
    var sub = curSub(state.page)
    var html = ''
    if (state.page === 'dashboard') html = renderDashboard(prof, sub)
    else if (state.page === 'metrics') html = renderMetrics(prof, sub)
    else if (state.page === 'timeline') html = renderTimeline(prof, sub)
    else if (state.page === 'treatment') html = renderTreatment(prof, sub)
    else if (state.page === 'care') html = renderCare(prof, sub)
    else if (state.page === 'trials') html = renderTrials(prof, sub)
    else if (state.page === 'records') html = renderRecords(prof, sub)
    else if (state.page === 'visits') html = renderVisits(prof, sub)
    else if (state.page === 'settings') html = renderSettings(prof, sub)
    main.innerHTML = html
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog')
    var t = $('#dialog-title')
    var b = $('#dialog-body')
    if (!dlg || !t || !b) return
    t.textContent = title
    b.innerHTML = bodyHtml
    dlg._onSubmit = onSubmit
    if (typeof dlg.showModal === 'function') dlg.showModal()
    else dlg.setAttribute('open', 'open')
  }

  function closeDialog() {
    var dlg = $('#dialog')
    if (!dlg) return
    if (typeof dlg.close === 'function' && dlg.open) dlg.close()
    else dlg.removeAttribute('open')
  }

  function postRecord(kind, payload, isPrivate) {
    var prof = curProfile()
    if (!prof) return Promise.reject(new Error('无当前档案'))
    if (location.protocol === 'file:' || !global.MEN_LIVE_API) {
      return Promise.resolve({ ok: true, localOnly: true })
    }
    return fetch(apiUrl('/api/records'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload, private: Boolean(isPrivate) })
    }).then(function (r) {
      if (!r.ok) return r.json().then(function (e) { throw new Error(e.error || ('HTTP ' + r.status)) })
      return r.json()
    })
  }

  function openAddTreatmentDialog() {
    var today = data().TODAY || '2026-11-25'
    openDialog('记录新治疗事件（MEN1/MEN2 多学科专科）', '' +
      '<div class="quote-box"><strong>安全提醒：</strong>MEN2 行任何甲状腺/甲状旁腺手术前必须先查血/尿甲氧基肾上腺素排除嗜铬细胞瘤；未充分 α 阻滞前严禁单用 β 阻滞剂。</div>' +
      '<label>治疗类型<select name="courseKind">' +
        '<option value="selpercatinib">塞普替尼（Selpercatinib · 高选择性 RET 抑制剂）</option>' +
        '<option value="pralsetinib">普拉替尼（Pralsetinib · 高选择性 RET 抑制剂）</option>' +
        '<option value="vandetanib">凡德他尼（Vandetanib · 多靶点 MKI，严密查 QTc）</option>' +
        '<option value="cabozantinib">卡博替尼（Cabozantinib · 多靶点 MKI）</option>' +
        '<option value="ssa_lanreotide">醋酸兰瑞肽 / 长效奥曲肽（生长抑素类似物 SSA）</option>' +
        '<option value="everolimus">依维莫司 / 舒尼替尼 / 索凡替尼（GEP-NET 靶向）</option>' +
        '<option value="prrt_lu177">177Lu-DOTATATE PRRT 肽受体核素治疗</option>' +
        '<option value="thyroidectomy">预防性/治疗性甲状腺全切术（术后 L-T4 生理替代）</option>' +
        '<option value="adrenalectomy">保留皮质肾上腺切除术（术前 7–14 天 α 阻滞）</option>' +
        '<option value="parathyroidectomy">甲状旁腺 3.5 腺体次全切 / 全切自体移植</option>' +
        '<option value="cabergoline">卡麦角林 / 溴隐亭（垂体泌乳素瘤）</option>' +
        '<option value="other">其他专科治疗 / 临床试验</option>' +
      '</select></label>' +
      '<label>治疗名称（简短标签）<input name="title" required placeholder="如 塞普替尼 160mg BID / 兰瑞肽第 21 针 / 保留皮质肾上腺切除"></label>' +
      '<label>开始日期<input name="startDate" type="date" required value="' + esc(today) + '"></label>' +
      '<label>结束日期（长期维持可留空）<input name="endDate" type="date"></label>' +
      '<label>方案/剂量原话<input name="regimenText" placeholder="如 Selpercatinib 160mg BID；Lanreotide 120mg q28d 深部皮下"></label>' +
      '<label>状态<select name="statusText"><option value="进行中">进行中</option><option value="已完成">已完成</option><option value="维持随访中">维持随访中</option><option value="计划中">计划中</option></select></label>' +
      '<label>就诊医院/科室<input name="org" placeholder="如 内分泌科 / 甲状腺外科 / 泌尿外科 / 核医学科"></label>' +
      '<label>备注<textarea name="note" rows="2" placeholder="客观记录术前嗜铬排查、QTc/肝酶监测或医嘱备注"></textarea></label>',
      function (fd) {
        var payload = {
          courseKind: fd.get('courseKind'),
          title: String(fd.get('title') || '').trim(),
          startDate: fd.get('startDate'),
          endDate: fd.get('endDate') || null,
          regimenText: String(fd.get('regimenText') || '').trim(),
          statusText: fd.get('statusText'),
          org: String(fd.get('org') || '').trim(),
          note: String(fd.get('note') || '').trim()
        }
        if (!payload.title || !payload.startDate) { toast('请填写治疗名称与开始日期'); return }
        postRecord('treatment', payload, false).then(function () {
          var prof = curProfile()
          prof.treatments = prof.treatments || []
          prof.treatments.push(Object.assign({ id: 'tr-' + Date.now() }, payload))
          closeDialog()
          render()
          toast('已记录治疗事件并落库本机 SQLite')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      }
    )
  }

  function openNewProfileDialog() {
    openDialog('新建患者或家系成员档案', '' +
      '<label>档案名称 / 昵称<input name="name" required maxlength="40" placeholder="如 林同学（家系 RET 携带者）"></label>' +
      '<label>年龄（选填）<input name="ageYears" type="number" min="1" max="120" placeholder="如 34"></label>' +
      '<label>MEN 分型或随访标签<input name="meta" placeholder="如 MEN2A RET p.C634R / MEN1 家系随访"></label>',
      function (fd) {
        var name = String(fd.get('name') || '').trim()
        var age = fd.get('ageYears') ? Number(fd.get('ageYears')) : null
        var meta = String(fd.get('meta') || '').trim()
        if (!name) { toast('请填写档案名称'); return }
        var doneLocal = function (key) {
          profiles().push({
            id: key, name: name, ageYears: age, tag: meta || '个人多腺体随访档案',
            headline: '新建个人随访档案（is_demo=0），可点击「记录激素/化验」与「记录新治疗事件」开始记录。',
            isDemo: false, genetics: {}, glandImaging: [], treatments: [], labs: [],
            pheoSafetyLogs: [], calciumParathyroidLogs: [], retTkiSafetyLogs: [], gepPituitaryLogs: [],
            meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          })
          state.profileId = key
          closeDialog()
          render()
          toast('已创建新档案：' + name)
        }
        if (location.protocol === 'file:' || !global.MEN_LIVE_API) { doneLocal('local-' + Date.now()); return }
        fetch(apiUrl('/api/subjects'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name: name, ageYears: age, meta: meta })
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status)
          return r.json()
        }).then(function (res) {
          doneLocal(res.profileKey || ('local-' + Date.now()))
        }).catch(function (e) { toast('新建失败：' + e.message) })
      }
    )
  }

  function openAddLabDialog() {
    var today = data().TODAY || '2026-11-25'
    var opts = metricDefs().map(function (m) {
      return '<option value="' + esc(m.key) + '">' + esc(m.shortTitle + '（' + m.unit + '）') + '</option>'
    }).join('')
    openDialog('录入内分泌激素 / 肿瘤标志物指标', '' +
      '<label>指标项目<select name="metricKey">' + opts + '</select></label>' +
      '<label>日期<input name="date" type="date" required value="' + esc(today) + '"></label>' +
      '<label>数值<input name="value" type="number" step="0.01" required placeholder="输入客观数值"></label>' +
      '<label>分轨阶段<select name="carePhase"><option value="术前排查期">术前排查期</option><option value="术后基线期">术后基线期</option><option value="RET靶向治疗期">RET靶向治疗期</option><option value="SSA联合靶向随访期">SSA联合靶向随访期</option><option value="长期年度随访期">长期年度随访期</option></select></label>' +
      '<label>检验机构<input name="org" value="内分泌检验科"></label>' +
      '<label>备注<input name="note" placeholder="如 静卧采血 / 停用 PPI 后复查"></label>',
      function (fd) {
        var mKey = fd.get('metricKey')
        var def = metricByKey(mKey)
        var payload = {
          metricKey: mKey,
          date: fd.get('date'),
          value: Number(fd.get('value')),
          unit: def ? def.unit : '',
          carePhase: fd.get('carePhase'),
          org: String(fd.get('org') || '').trim(),
          note: String(fd.get('note') || '').trim()
        }
        postRecord('lab', payload, false).then(function () {
          var prof = curProfile()
          prof.labs = prof.labs || []
          prof.labs.push(Object.assign({ id: 'lab-' + Date.now() }, payload))
          closeDialog()
          render()
          toast('已录入 ' + (def ? def.shortTitle : mKey))
        }).catch(function (e) { toast('录入失败：' + e.message) })
      }
    )
  }

  function bindEvents() {
    var profSel = $('#profile-select')
    if (profSel) profSel.addEventListener('change', function () {
      state.profileId = profSel.value
      state.pinnedPoint = null
      render()
    })

    var dlgForm = $('#dialog-form')
    if (dlgForm) dlgForm.addEventListener('submit', function (ev) {
      ev.preventDefault()
      var dlg = $('#dialog')
      if (dlg && typeof dlg._onSubmit === 'function') dlg._onSubmit(new FormData(dlgForm))
    })
    var dlgClose = $('#dialog-close')
    var dlgCancel = $('#dialog-cancel')
    if (dlgClose) dlgClose.addEventListener('click', closeDialog)
    if (dlgCancel) dlgCancel.addEventListener('click', closeDialog)

    document.addEventListener('click', function (ev) {
      var target = ev.target
      if (!target || !target.closest) return

      var navBtn = target.closest('[data-page]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        var sb = $('#sidebar')
        if (sb) sb.classList.remove('open')
        render()
        return
      }

      var subBtn = target.closest('[data-sub]')
      if (subBtn) {
        state.sub[state.page] = subBtn.getAttribute('data-sub')
        render()
        return
      }

      var flipEl = target.closest('[data-flip]')
      if (flipEl) {
        var fk = flipEl.getAttribute('data-flip')
        state.flipped[fk] = !state.flipped[fk]
        flipEl.classList.toggle('flipped', state.flipped[fk])
        return
      }

      var pinEl = target.closest('[data-pin-metric]')
      if (pinEl) {
        var pk = pinEl.getAttribute('data-pin-metric')
        var pidx = Number(pinEl.getAttribute('data-pin-idx'))
        var def = metricByKey(pk)
        var rows = labsFor(curProfile(), pk, state.range)
        var row = rows[pidx]
        if (def && row) {
          state.pinnedPoint = { title: def.shortTitle, date: row.date, value: fmtNum(row.value, def.decimals), unit: def.unit, org: row.org }
          render()
        }
        return
      }

      var openPv = target.closest('[data-open]')
      if (openPv && pv) {
        pv.open(openPv.getAttribute('data-open'))
        return
      }

      var viewRep = target.closest('[data-view-report]')
      if (viewRep && pv) {
        var rid = viewRep.getAttribute('data-view-report')
        var rep = filterPublicRecords(curProfile().reports).find(function (r) { return r.id === rid })
        state._pvReport = rep || null
        pv.open('report')
        return
      }

      var toggleTrial = target.closest('[data-toggle-trial]')
      if (toggleTrial) {
        var nct = toggleTrial.getAttribute('data-toggle-trial')
        var prof = curProfile()
        prof.savedTrials = prof.savedTrials || []
        var idx = prof.savedTrials.indexOf(nct)
        if (idx >= 0) { prof.savedTrials.splice(idx, 1); toast('已取消收藏 ' + nct) }
        else { prof.savedTrials.push(nct); toast('已收藏 ' + nct) }
        render()
        return
      }

      var adoptCand = target.closest('[data-adopt-cand]')
      if (adoptCand) {
        var cid = adoptCand.getAttribute('data-adopt-cand')
        var cidx = state.mineruCandidates.findIndex(function (c) { return c.id === cid })
        if (cidx >= 0) {
          var cand = state.mineruCandidates.splice(cidx, 1)[0]
          var payload = { metricKey: cand.metricKey, date: cand.date, value: cand.value, unit: cand.unit, carePhase: '文档解析核对', org: cand.source, note: '人工核对采用' }
          postRecord('lab', payload, false).then(function () {
            curProfile().labs.push(Object.assign({ id: 'lab-' + Date.now() }, payload))
            render()
            toast('已核对采用并写入正式监测表')
          })
        }
        return
      }

      var actBtn = target.closest('[data-action]')
      if (!actBtn) return
      var act = actBtn.getAttribute('data-action')
      var today = data().TODAY || '2026-11-25'

      if (act === 'go-page') {
        state.page = actBtn.getAttribute('data-to') || 'dashboard'
        render()
      } else if (act === 'create-subject') {
        openNewProfileDialog()
      } else if (act === 'add-treatment') {
        openAddTreatmentDialog()
      } else if (act === 'add-lab') {
        openAddLabDialog()
      } else if (act === 'add-pheo') {
        openDialog('记录嗜铬细胞瘤安全排查与 α 阻滞准备', '' +
          '<label>日期<input name="loggedOn" type="date" required value="' + esc(today) + '"></label>' +
          '<label>收缩压 (mmHg)<input name="bpSystolic" type="number" placeholder="如 124"></label>' +
          '<label>舒张压 (mmHg)<input name="bpDiastolic" type="number" placeholder="如 78"></label>' +
          '<label>心率 (次/分)<input name="heartRateBpm" type="number" placeholder="如 74"></label>' +
          '<label>α 阻滞剂准备与扩容备注<input name="alphaBlockerNote" placeholder="如 酚苄明/多沙唑嗪天数与饮水扩容"></label>' +
          '<label>术前排查结论原话<input name="preopClearanceNote" placeholder="如 血浆游离 MNs 正常，排除嗜铬细胞瘤"></label>',
          function (fd) {
            var payload = {
              loggedOn: fd.get('loggedOn'),
              bpSystolic: fd.get('bpSystolic') ? Number(fd.get('bpSystolic')) : null,
              bpDiastolic: fd.get('bpDiastolic') ? Number(fd.get('bpDiastolic')) : null,
              heartRateBpm: fd.get('heartRateBpm') ? Number(fd.get('heartRateBpm')) : null,
              alphaBlockerNote: String(fd.get('alphaBlockerNote') || '').trim(),
              betaGuardConfirmed: 1,
              paroxysmalFlag: 0,
              preopClearanceNote: String(fd.get('preopClearanceNote') || '').trim()
            }
            postRecord('pheo_safety', payload, false).then(function () {
              curProfile().pheoSafetyLogs.push(Object.assign({ id: 'ph-' + Date.now() }, payload))
              closeDialog(); render(); toast('已保存嗜铬细胞瘤排查日志')
            })
          })
      } else if (act === 'add-calcium') {
        openDialog('记录血钙与甲状旁腺随访', '' +
          '<label>日期<input name="loggedOn" type="date" required value="' + esc(today) + '"></label>' +
          '<label>白蛋白校正血钙 (mmol/L)<input name="correctedCaMmol" type="number" step="0.01" placeholder="如 2.38"></label>' +
          '<label>全段 PTH (pg/mL)<input name="pthPgMl" type="number" step="0.1" placeholder="如 48.0"></label>' +
          '<label>补钙/骨化三醇方案<input name="supplementRegimen" placeholder="如 骨化三醇 0.25μg QD + 碳酸钙"></label>' +
          '<label>肾结石与骨密度备注<input name="kidneyBoneNote" placeholder="如 双肾超声无结石"></label>',
          function (fd) {
            var payload = {
              loggedOn: fd.get('loggedOn'),
              correctedCaMmol: fd.get('correctedCaMmol') ? Number(fd.get('correctedCaMmol')) : null,
              pthPgMl: fd.get('pthPgMl') ? Number(fd.get('pthPgMl')) : null,
              tetanyNumbnessFlag: 0,
              supplementRegimen: String(fd.get('supplementRegimen') || '').trim(),
              kidneyBoneNote: String(fd.get('kidneyBoneNote') || '').trim()
            }
            postRecord('calcium_parathyroid', payload, false).then(function () {
              curProfile().calciumParathyroidLogs.push(Object.assign({ id: 'ca-' + Date.now() }, payload))
              closeDialog(); render(); toast('已保存血钙与甲旁腺日志')
            })
          })
      } else if (act === 'add-ret-safety') {
        openDialog('记录 RET 抑制剂 / MKI 安全随访', '' +
          '<label>日期<input name="assessedOn" type="date" required value="' + esc(today) + '"></label>' +
          '<label>当前用药<input name="regimenDrugText" required placeholder="如 塞普替尼 160mg BID / 凡德他尼 300mg QD"></label>' +
          '<label>心电图 QTcF (ms)<input name="qtcMs" type="number" placeholder="如 435"></label>' +
          '<label>谷丙转氨酶 ALT (U/L)<input name="altVal" type="number" placeholder="如 30"></label>' +
          '<label>居家血压<input name="homeBpText" placeholder="如 124/80 mmHg"></label>' +
          '<label>医生调量/随访原话<input name="doseHoldNote" placeholder="如 维持原剂量"></label>',
          function (fd) {
            var payload = {
              assessedOn: fd.get('assessedOn'),
              regimenDrugText: String(fd.get('regimenDrugText') || '').trim(),
              qtcMs: fd.get('qtcMs') ? Number(fd.get('qtcMs')) : null,
              altVal: fd.get('altVal') ? Number(fd.get('altVal')) : null,
              homeBpText: String(fd.get('homeBpText') || '').trim(),
              doseHoldNote: String(fd.get('doseHoldNote') || '').trim()
            }
            postRecord('ret_tki_safety', payload, false).then(function () {
              curProfile().retTkiSafetyLogs.push(Object.assign({ id: 'tk-' + Date.now() }, payload))
              closeDialog(); render(); toast('已保存靶向安全日志')
            })
          })
      } else if (act === 'add-gep') {
        openDialog('记录 MEN1 胃肠胰 NET / 垂体与家系筛查', '' +
          '<label>日期<input name="loggedOn" type="date" required value="' + esc(today) + '"></label>' +
          '<label>血清泌乳素 PRL 或 IGF-1 (ng/mL)<input name="prlOrIgf1Val" type="number" step="0.1" placeholder="如 19.4"></label>' +
          '<label>嗜铬粒蛋白 A CgA (ng/mL)<input name="cgaVal" type="number" step="0.1" placeholder="如 134"></label>' +
          '<label>PPI 干扰核对<input name="ppiWashoutNote" placeholder="如 抽血前已按医嘱停用奥美拉唑 14 天"></label>' +
          '<label>家系级联筛查备注<input name="familyCascadeNote" placeholder="如 子代/同胞基因验证进度"></label>',
          function (fd) {
            var payload = {
              loggedOn: fd.get('loggedOn'),
              prlOrIgf1Val: fd.get('prlOrIgf1Val') ? Number(fd.get('prlOrIgf1Val')) : null,
              cgaVal: fd.get('cgaVal') ? Number(fd.get('cgaVal')) : null,
              ppiWashoutNote: String(fd.get('ppiWashoutNote') || '').trim(),
              familyCascadeNote: String(fd.get('familyCascadeNote') || '').trim()
            }
            postRecord('gep_pituitary', payload, false).then(function () {
              curProfile().gepPituitaryLogs.push(Object.assign({ id: 'gp-' + Date.now() }, payload))
              closeDialog(); render(); toast('已保存胃肠胰与家系日志')
            })
          })
      } else if (act === 'add-report') {
        openDialog('登记医疗报告', '' +
          '<label>报告标题<input name="title" required placeholder="如 2026-11 内分泌肿瘤复查全套化验"></label>' +
          '<label>报告日期<input name="reportedOn" type="date" value="' + esc(today) + '"></label>' +
          '<label>关键摘录<textarea name="keyFinding" rows="3" placeholder="原话摘录关键化验、基因或影像结论"></textarea></label>',
          function (fd) {
            var payload = { title: String(fd.get('title') || '').trim(), reportedOn: fd.get('reportedOn'), keyFinding: String(fd.get('keyFinding') || '').trim(), sourceState: '原件已登记' }
            postRecord('report', payload, false).then(function () {
              curProfile().reports.push(Object.assign({ id: 'rep-' + Date.now() }, payload))
              closeDialog(); render(); toast('已登记报告')
            })
          })
      } else if (act === 'add-prep') {
        openDialog('添加复诊问题', '' +
          '<label>问题内容<textarea name="content" rows="3" required placeholder="输入下次复诊想问内分泌/外科医生的问题"></textarea></label>' +
          '<label>关联来源<input name="sourceRef" placeholder="如 降钙素趋势 / 术前嗜铬排查"></label>',
          function (fd) {
            var payload = { content: String(fd.get('content') || '').trim(), sourceRef: String(fd.get('sourceRef') || '').trim(), addedOn: today, selectedForExport: true }
            postRecord('visit_prep', payload, false).then(function () {
              curProfile().visitPrep.push(Object.assign({ id: 'vp-' + Date.now() }, payload))
              closeDialog(); render(); toast('已添加复诊问题')
            })
          })
      } else if (act === 'add-feeling') {
        openDialog('写私密记录（默认严格隔离）', '' +
          '<label>主题<input name="topic" placeholder="如 复查前焦虑 / 家系遗传沟通"></label>' +
          '<label>内容<textarea name="body" rows="4" required placeholder="仅保存在本机私密区，绝不进入看板、导出或 AI 对话"></textarea></label>',
          function (fd) {
            var payload = { notedOn: today, topic: String(fd.get('topic') || '').trim(), body: String(fd.get('body') || '').trim(), author: '本人' }
            postRecord('feelings', payload, true).then(function () {
              curProfile().feelings.push(Object.assign({ id: 'feel-' + Date.now(), private: true }, payload))
              closeDialog(); render(); toast('已保存至本机私密区')
            })
          })
      } else if (act === 'add-hospital') {
        openDialog('添加就诊医院与 MDT 团队', '' +
          '<label>医院名称<input name="name" required placeholder="如 XX 医院"></label>' +
          '<label>科室/MDT<input name="dept" placeholder="如 内分泌科 / 甲状腺外科 / 核医学科"></label>' +
          '<label>出诊时间或备注<input name="contact" placeholder="如 周三上午内分泌肿瘤 MDT"></label>',
          function (fd) {
            var payload = { profileKey: curProfile().id, name: String(fd.get('name') || '').trim(), dept: String(fd.get('dept') || '').trim(), contact: String(fd.get('contact') || '').trim() }
            if (location.protocol !== 'file:' && global.MEN_LIVE_API) {
              fetch(apiUrl('/api/hospitals'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
            }
            curProfile().hospitals.push(Object.assign({ id: 'h-' + Date.now(), ver: 1 }, payload))
            closeDialog(); render(); toast('已添加医院信息')
          })
      } else if (act === 'draft-visit') {
        var prof = curProfile()
        var gen = prof.genetics || {}
        var preps = filterPublicRecords(prof.visitPrep).map(function (v, i) { return (i + 1) + '. ' + v.content }).join('\n')
        var draft = '【小腺宝 MenPal 复诊整理草稿 · 已自动排除私密记录】\n' +
          '档案：' + prof.name + '（' + (gen.subtypeLabel || prof.tag || 'MEN1/MEN2') + '）\n' +
          '胚系基因：' + (gen.mutationExonCodon || '未登记') + '；ATA 分类原话：' + (gen.ataTierText || '不适用/未登记') + '\n' +
          '术前嗜铬细胞瘤排查状态：' + (gen.pheoScreenStatusText || '未登记') + '\n' +
          '待问医生问题：\n' + (preps || '暂无待问条目') + '\n' +
          '请帮我把以上公开客观记录整理成 3 分钟内分泌/多学科门诊沟通提纲，不要做诊断或推荐用药。'
        sendDraftToAgent(draft)
      } else if (act === 'mineru-demo') {
        state.mineruCandidates.unshift({
          id: 'cand-' + Date.now(), target: 'lab', metricKey: 'PTH', date: today, value: 58.4, unit: 'pg/mL',
          source: '模拟解析_内分泌甲旁腺复查单.pdf', note: '待人工核对采用'
        })
        state.sub.records = 'candidates'
        render()
        toast('已生成 1 条待核对候选（未入库，请人工核对）')
      } else if (act === 'save-mineru') {
        var inp = $('#mineru-token-input')
        var tk = inp ? inp.value.trim() : ''
        if (!tk) { toast('请先粘贴 Token'); return }
        state.mineruConfigured = true
        state.mineruMasked = '****' + tk.slice(-4)
        if (inp) inp.value = ''
        if (location.protocol !== 'file:' && global.MEN_LIVE_API) {
          fetch(apiUrl('/api/mineru/token'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: tk }) })
        }
        toast('Token 已保存（掩码 ' + state.mineruMasked + '）')
      } else if (act === 'save-root') {
        var dirInp = $('#data-root-input')
        var dir = dirInp ? dirInp.value.trim() : ''
        if (isForbiddenDir(dir)) { toast('禁止选择主目录、桌面、下载根目录或临时目录'); return }
        state.dataRoot = dir
        if (location.protocol !== 'file:' && global.MEN_LIVE_API) {
          fetch(apiUrl('/api/root'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dir: dir }) })
        }
        toast('本机安全资料目录已更新')
      }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (!t) return
      if (t.matches && t.matches('[data-pick-metric]')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        else if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = Boolean(t.checked); render()
      } else if (t.id === 'trial-type') {
        state.trialType = t.value; render()
      } else if (t.id === 'trial-region') {
        state.trialRegion = t.value; render()
      } else if (t.id === 'trial-subtype') {
        state.trialSubtype = t.value; render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'trial-kw') {
        state.trialKw = ev.target.value
        render()
        var el = $('#trial-kw')
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length) }
      }
    })

    var btnTheme = $('#btn-theme')
    if (btnTheme) btnTheme.addEventListener('click', function () {
      var order = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']
      state.theme = order[(order.indexOf(state.theme) + 1) % order.length]
      document.documentElement.setAttribute('data-theme', state.theme)
      toast('已切换主题：' + state.theme)
    })

    var btnFont = $('#btn-font')
    if (btnFont) btnFont.addEventListener('click', function () {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
      toast(state.largeFont ? '已开启大字模式' : '已恢复标准字号')
    })

    var btnMenu = $('#btn-menu')
    if (btnMenu) btnMenu.addEventListener('click', function () {
      var sb = $('#sidebar')
      if (sb) sb.classList.toggle('open')
    })

    var agToggle = $('#agent-toggle')
    var agClose = $('#btn-agent-close')
    if (agToggle) agToggle.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.toggle('collapsed')
    })
    if (agClose) agClose.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.add('collapsed')
    })
  }

  var pv = null
  function initPageView() {
    if (typeof global.createPageView !== 'function') return
    pv = global.createPageView({ crumbRoot: '看板' })
    pv.define({
      key: 'report',
      title: '基因与随访报告',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || 'MEN1/MEN2 胚系基因与随访报告') + '</h2>' +
          '<p class="muted">报告日期：' + esc(rep.reportedOn || '—') + ' · 来源状态：' + esc(rep.sourceState || '原件已登记') + '</p>' +
          '<div class="quote-box"><strong>关键摘录：</strong>' + esc(rep.keyFinding || '暂无摘录') + '</div>' +
          '<p style="margin-top:12px"><button type="button" class="pv-btn" data-pv-raw="1">查看报告原文 →</button></p></div>'
        var rawBtn = el.querySelector('[data-pv-raw]')
        if (rawBtn) rawBtn.addEventListener('click', function () { pv.open('report_raw') })
      }
    })
    pv.define({
      key: 'report_raw',
      title: '报告原文',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || '报告原文') + '</h2>' +
          '<pre style="white-space:pre-wrap;line-height:1.7">' + esc(rep.fullText || rep.keyFinding || '暂无原文') + '</pre></div>'
      }
    })
    pv.define({
      key: 'chart',
      title: '多指标病情一图秀',
      render: function (el) {
        el.innerHTML = renderOneChart(curProfile())
      }
    })
    pv.define({
      key: 'labs',
      title: '化验记录',
      render: function (el) {
        el.innerHTML = renderMetrics(curProfile(), 'table')
      }
    })
    pv.openFromHash()
  }

  function boot() {
    var list = profiles()
    if (list.length) state.profileId = list[0].id
    initPageView()
    bindEvents()
    render()
  }

  global.MEN_APP = {
    APP_INFO: APP_INFO,
    PAGES: PAGES,
    ROUTES: ROUTES,
    state: state,
    render: render,
    filterPublicRecords: filterPublicRecords,
    countPrivateRecords: countPrivateRecords
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.MEN_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.MEN_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.MEN_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[menpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.MEN_APP) {
      window.MEN_APP.state.trialRecords = t.records
      if (t.total) window.MEN_APP.state.trialSnapshotTotal = t.total
      if (window.MEN_APP.state.page === 'trials') window.MEN_APP.render()
    }
  }).catch(function () {})
})()
