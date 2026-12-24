// ==UserScript==
// @name         B站封面外显数据增强
// @name:zh-CN   B站封面外显数据增强
// @namespace    https://github.com/Natsusomekeishi/bilibili-cover-stats
// @version      0.3.0
// @description  在 B 站首页、搜索、热门、空间等列表卡片的封面上直接叠加播放量、弹幕数、点赞等数据，支持赞播比、失效标记与排序，兼容 BewlyBewly；可在脚本管理器菜单「设置」中配置。
// @author       羊阿闹
// @homepageURL  https://github.com/Natsusomekeishi/bilibili-cover-stats
// @supportURL   https://github.com/Natsusomekeishi/bilibili-cover-stats/issues
// @updateURL    https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js
// @downloadURL  https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js
// @icon         https://www.bilibili.com/favicon.ico
// @license      GPL-3.0-or-later
// @match        *://www.bilibili.com/*
// @match        *://search.bilibili.com/*
// @match        *://space.bilibili.com/*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @noframes
// ==/UserScript==

/*
 * B站封面外显数据增强
 * 作者：羊阿闹    B 站：https://space.bilibili.com/23785358
 * 仓库：https://github.com/Natsusomekeishi/bilibili-cover-stats
 * 协议：GPL-3.0-or-later
 *
 * 功能：
 *   · 在列表卡片封面左下角叠加「播放 · 弹幕 · 点赞」等数据角标
 *   · 数据优先读页面已有的统计文本，开启接口增强后用 B 站 web 接口补全点赞/投币/收藏/赞播比/失效状态
 *   · 支持按播放量、点赞、赞播比重排当前页
 *   · 脚本管理器菜单「设置」打开配置窗口
 */

(function () {
  'use strict';

  const VERSION = '0.3.0';
  const AUTHOR = '羊阿闹';
  const AUTHOR_URL = 'https://space.bilibili.com/23785358';
  const CONFIG_KEY = 'bcs:config';
  const CACHE_KEY = 'bcs:cache';
  const CACHE_TTL = 6 * 60 * 60 * 1000;
  const CACHE_MAX = 400;
  const API_GAP = 420;
  const API_TIMEOUT = 8000;

  const DEFAULTS = {
    enabled: true,
    useApi: true,
    markInvalid: true,
    fields: {
      play: true,
      danmaku: true,
      like: true,
      coin: false,
      favorite: false,
      ratio: false,
      duration: false
    },
    position: 'left-bottom',
    opacity: 0.88,
    sortBy: 'none'
  };

  /* =========================================================================
   * 1. 配置与缓存
   * ======================================================================= */
  function readStore(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const raw = GM_getValue(key);
        if (raw != null && raw !== '') return typeof raw === 'string' ? JSON.parse(raw) : raw;
      }
    } catch (e) {
      /* 忽略 */
    }
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* 忽略 */
    }
    return fallback;
  }

  function writeStore(key, value) {
    const raw = JSON.stringify(value);
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, raw);
        return;
      }
    } catch (e) {
      /* 回退 localStorage */
    }
    try {
      localStorage.setItem(key, raw);
    } catch (e) {
      /* 忽略 */
    }
  }

  function mergeConfig(saved) {
    const cfg = Object.assign({}, DEFAULTS, saved || {});
    cfg.fields = Object.assign({}, DEFAULTS.fields, (saved && saved.fields) || {});
    return cfg;
  }

  let config = mergeConfig(readStore(CONFIG_KEY, null));

  let cache = readStore(CACHE_KEY, {}) || {};
  let cacheDirty = false;

  function saveCache() {
    if (!cacheDirty) return;
    const keys = Object.keys(cache);
    if (keys.length > CACHE_MAX) {
      keys
        .sort((a, b) => (cache[a].t || 0) - (cache[b].t || 0))
        .slice(0, keys.length - CACHE_MAX)
        .forEach((k) => delete cache[k]);
    }
    writeStore(CACHE_KEY, cache);
    cacheDirty = false;
  }

  function cacheGet(bvid) {
    const item = cache[bvid];
    if (!item) return null;
    if (Date.now() - (item.t || 0) > CACHE_TTL) {
      delete cache[bvid];
      cacheDirty = true;
      return null;
    }
    return item;
  }

  function cacheSet(bvid, data) {
    cache[bvid] = Object.assign({}, data, { t: Date.now() });
    cacheDirty = true;
    saveCache();
  }

  /* =========================================================================
   * 2. 工具函数
   * ======================================================================= */
  function parseCount(text) {
    if (!text) return null;
    const s = String(text).replace(/[,\s]/g, '');
    const m = s.match(/^([\d.]+)\s*(亿|万|千|w|k)?/i);
    if (!m) return null;
    const n = parseFloat(m[1]);
    if (!isFinite(n)) return null;
    const unit = (m[2] || '').toLowerCase();
    if (unit === '亿') return Math.round(n * 1e8);
    if (unit === '万' || unit === 'w') return Math.round(n * 1e4);
    if (unit === '千' || unit === 'k') return Math.round(n * 1e3);
    return Math.round(n);
  }

  function formatCount(n) {
    if (n == null || !isFinite(n)) return '';
    if (n >= 1e8) return `${(n / 1e8).toFixed(1).replace(/\.0$/, '')}亿`;
    if (n >= 1e4) return `${(n / 1e4).toFixed(1).replace(/\.0$/, '')}万`;
    return String(n);
  }

  function formatDuration(seconds) {
    if (seconds == null || !isFinite(seconds)) return '';
    const s = Math.round(seconds);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = (v) => String(v).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* =========================================================================
   * 3. 卡片识别
   * ======================================================================= */
  const cardData = new WeakMap();
  const CARD_SELECTOR = '.bili-video-card, .video-card, .video-page-card-small';

  // BewlyBewly 等扩展会把界面渲染到自己的 shadow DOM 里
  function getExtraRoots() {
    const roots = [];
    const bewly = document.getElementById('bewly');
    if (bewly && bewly.shadowRoot) roots.push(bewly.shadowRoot);
    return roots;
  }

  function eachRoot(fn) {
    fn(document);
    getExtraRoots().forEach(fn);
  }

  function getCover(card) {
    const selectors = [
      'a.bili-video-card__image--link',
      '.bili-video-card__wrap a[href*="/video/"]',
      '.bili-video-card__cover a[href*="/video/"]',
      'a.bili-cover-card',
      '.video-card__content > a[href*="/video/"]',
      '.pic a.video-awesome-img',
      '.video-page-card-small a[href*="/video/"]',
      '.group\\/cover',
      'a[href*="/video/"]'
    ];
    for (const sel of selectors) {
      const el = card.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function readDomStats(card) {
    const out = { play: '', danmaku: '', duration: '' };
    const items = card.querySelectorAll('.bili-video-card__stats--item');
    if (items.length) {
      out.play = (items[0].textContent || '').trim();
      if (items[1]) out.danmaku = (items[1].textContent || '').trim();
      const d = card.querySelector('.bili-video-card__stats__duration');
      if (d) out.duration = (d.textContent || '').trim();
      return out;
    }
    // 空间页：数据直接叠在封面上（播放 / 弹幕 / 时长）
    const coverStats = card.querySelectorAll('.bili-cover-card__stat');
    if (coverStats.length) {
      const texts = Array.from(coverStats)
        .map((e) => (e.textContent || '').trim())
        .filter(Boolean);
      out.play = texts[0] || '';
      out.danmaku = texts[1] || '';
      out.duration = texts[2] || '';
      return out;
    }
    const vs = card.querySelector('.video-stat');
    if (vs) {
      const parts = Array.from(vs.children)
        .map((e) => (e.textContent || '').trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        out.play = parts[0];
        out.danmaku = parts[1];
      } else {
        const tokens = (vs.textContent || '').trim().split(/\s+/).filter(Boolean);
        out.play = tokens[0] || '';
        out.danmaku = tokens[1] || '';
      }
    }
    const pi = card.querySelector('.playinfo');
    if (pi) {
      const tokens = (pi.textContent || '').trim().split(/\s+/).filter(Boolean);
      out.play = tokens[0] || out.play;
      out.danmaku = tokens[1] || out.danmaku;
      const d = card.querySelector('.duration');
      if (d) out.duration = (d.textContent || '').trim();
    }
    return out;
  }

  function getCardInfo(card) {
    const cover = getCover(card);
    if (!cover) return null;
    const linkEl = cover.closest('a[href*="/video/"]') || card.querySelector('a[href*="/video/"]');
    const href = (cover.getAttribute && cover.getAttribute('href')) || (linkEl && linkEl.getAttribute('href')) || '';
    const m = href.match(/BV[0-9A-Za-z]{10}/);
    const dom = readDomStats(card);
    if (!m && !dom.play) return null;
    const nativeStatsOnCover = !!card.querySelector('.bili-cover-card__stats');
    return {
      card,
      cover,
      bvid: m ? m[0] : null,
      dom,
      nativeStatsOnCover,
      hasNativeDuration:
        !!card.querySelector('.bili-video-card__stats__duration, .video-page-card-small .duration, .bili-cover-card__stats')
    };
  }

  /* =========================================================================
   * 4. 角标渲染
   * ======================================================================= */
  const STYLE_ID = 'bcs-style';
  const CSS = `
    .bcs-badge {
      position: absolute;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(0, 0, 0, .62);
      color: #fff;
      font: 500 12px/1.35 -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      letter-spacing: .2px;
      white-space: nowrap;
      pointer-events: none;
      z-index: 6;
      text-shadow: 0 1px 2px rgba(0, 0, 0, .35);
      backdrop-filter: blur(3px);
      transition: opacity .15s ease;
    }
    .bcs-badge[data-pos="left-bottom"] { left: 8px; bottom: 8px; }
    .bcs-badge[data-pos="left-top"] { left: 8px; top: 8px; }
    .bcs-badge[data-pos="right-bottom"] { right: 8px; bottom: 8px; }
    .bcs-badge[data-pos="right-top"] { right: 8px; top: 8px; }
    .bcs-item { display: inline-flex; align-items: center; gap: 3px; }
    .bcs-ico { opacity: .75; font-size: 11px; }
    .bcs-badge.bcs-invalid { background: rgba(196, 32, 32, .86); }
    .video-page-card-small .bcs-badge {
      font-size: 11px; gap: 4px; padding: 2px 6px;
      max-width: calc(100% - 12px); overflow: hidden;
    }
    @keyframes bcs-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
    .bcs-loading .bcs-val { animation: bcs-pulse 1s ease-in-out infinite; }
  `;

  function ensureStyle(root) {
      const scope = root || document;
      if (scope.querySelector(`#${STYLE_ID}`)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
      const parent = scope === document ? document.head || document.documentElement : scope;
      parent.appendChild(style);
  }

  function buildBadge(info, data) {
    const raw = data.api || null;
    const api = raw && raw.ok ? raw : null;
    const dom = info.dom || {};
    const items = [];

    if (config.fields.play) {
      const v = api && api.view != null ? formatCount(api.view) : dom.play;
      if (v) items.push({ ico: '▶', val: v, key: 'play' });
    }
    if (config.fields.danmaku) {
      const v = api && api.danmaku != null ? formatCount(api.danmaku) : dom.danmaku;
      if (v) items.push({ ico: '弹', val: v, key: 'danmaku' });
    }
    if (config.fields.like && api && api.like != null) {
      items.push({ ico: '赞', val: formatCount(api.like), key: 'like' });
    }
    if (config.fields.coin && api && api.coin != null) {
      items.push({ ico: '币', val: formatCount(api.coin), key: 'coin' });
    }
    if (config.fields.favorite && api && api.favorite != null) {
      items.push({ ico: '藏', val: formatCount(api.favorite), key: 'favorite' });
    }
    if (config.fields.ratio && api && api.view > 0 && api.like != null) {
      const ratio = (api.like / api.view) * 100;
      items.push({ ico: '比', val: `${ratio.toFixed(1)}%`, key: 'ratio' });
    }
    if (config.fields.duration && !info.hasNativeDuration) {
      const d = api && api.duration != null ? formatDuration(api.duration) : dom.duration;
      if (d) items.push({ ico: '时', val: d, key: 'duration' });
    }

    const invalid = !!(raw && raw.invalid && config.markInvalid);
    if (invalid) items.unshift({ ico: '!', val: '失效', key: 'invalid' });
    if (!items.length && !data.api) {
      items.push({ ico: '▶', val: dom.play || '—', key: 'play' });
    }
    // 视频页右侧小卡封面很窄，最多显示两项，避免被裁切
    if (info.card && info.card.classList.contains('video-page-card-small') && items.length > 2) {
      items.length = 2;
    }

    return {
      invalid,
      html: items
        .map(
          (it) =>
            `<span class="bcs-item bcs-${it.key}"><span class="bcs-ico">${it.ico}</span><span class="bcs-val">${it.val}</span></span>`
        )
        .join('')
    };
  }

  function renderBadge(info, data) {
    const cover = info.cover;
    if (!cover) return;
      ensureStyle(cover.getRootNode && cover.getRootNode());

    let badge = cover.querySelector(':scope > .bcs-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'bcs-badge';
      const cs = getComputedStyle(cover);
      if (cs.position === 'static') cover.style.position = 'relative';
      cover.appendChild(badge);
    }

    const built = buildBadge(info, data);
    if (!built.html) {
      badge.remove();
      return;
    }
      // 空间页等自带封面底部统计的卡片，角标自动换到顶部避免重叠
      let pos = config.position;
      if (info.nativeStatsOnCover && pos.indexOf('bottom') !== -1) pos = pos.replace('bottom', 'top');
      badge.dataset.pos = pos;
    badge.style.opacity = String(config.opacity);
    badge.classList.toggle('bcs-invalid', built.invalid);
    badge.classList.toggle('bcs-loading', !!(config.useApi && info.bvid && !data.api));
    badge.innerHTML = built.html;
    if (built.invalid) badge.title = '该视频已失效或不可见';
    else if (data.api && data.api.owner) badge.title = `UP 主：${data.api.owner}`;
    else badge.title = '';
  }

  /* =========================================================================
   * 5. 接口增强（点赞 / 投币 / 收藏 / 赞播比 / 时长 / 失效）
   * ======================================================================= */
  const pending = new Map();
  const queue = [];
  let pumping = false;
  let pausedUntil = 0;

  function enqueueStat(bvid, cb) {
    if (!bvid) return;
    const cached = cacheGet(bvid);
    if (cached) {
      cb(cached);
      return;
    }
    if (pending.has(bvid)) {
      pending.get(bvid).push(cb);
      return;
    }
    pending.set(bvid, [cb]);
    queue.push(bvid);
    pump();
  }

  async function fetchStat(bvid) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT);
    try {
      const res = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`, {
        credentials: 'include',
        signal: controller.signal
      });
      const json = await res.json();
      if (json.code === 0 && json.data) {
        const stat = json.data.stat || {};
        return {
          ok: true,
          view: stat.view,
          danmaku: stat.danmaku,
          like: stat.like,
          coin: stat.coin,
          favorite: stat.favorite,
          reply: stat.reply,
          share: stat.share,
          duration: json.data.duration,
          owner: json.data.owner ? json.data.owner.name : '',
          title: json.data.title || '',
          invalid: false
        };
      }
      const invalidCodes = [-404, -403, 62002, 62004, 62012];
      return {
        ok: false,
        code: json.code,
        message: json.message || '',
        invalid: invalidCodes.indexOf(json.code) !== -1
      };
    } catch (e) {
      return { ok: false, code: -1, message: String(e), invalid: false };
    } finally {
      clearTimeout(timer);
    }
  }

  async function pump() {
    if (pumping) return;
    pumping = true;
    while (queue.length) {
      if (Date.now() < pausedUntil) {
        await sleep(Math.min(pausedUntil - Date.now(), 5000));
        continue;
      }
      const bvid = queue.shift();
      const callbacks = pending.get(bvid) || [];
      const data = await fetchStat(bvid);
      if (!data.ok && (data.code === -352 || data.code === -412)) {
        // 触发风控，暂停一段时间再继续
        pausedUntil = Date.now() + 60 * 1000;
      }
      if (data.ok || data.invalid) cacheSet(bvid, data);
      pending.delete(bvid);
      callbacks.forEach((cb) => {
        try {
          cb(data);
        } catch (e) {
          /* 忽略单个回调错误 */
        }
      });
      if (queue.length) await sleep(API_GAP);
    }
    pumping = false;
  }

  /* =========================================================================
   * 6. 扫描与处理
   * ======================================================================= */
  let scanning = false;

  function processCard(card) {
    const info = getCardInfo(card);
    if (!info) return;
    const data = cardData.get(card) || {};

    if (card.dataset.bcsState === 'done' && data.info && card.querySelector('.bcs-badge')) {
      if (data.api || !config.useApi || !info.bvid) return;
    }

    data.info = info;
    cardData.set(card, data);
    renderBadge(info, data);
    card.dataset.bcsState = 'done';

    if (!config.useApi || !info.bvid) return;

    const cached = cacheGet(info.bvid);
    if (cached) {
      data.api = cached;
      renderBadge(info, data);
      return;
    }
    enqueueStat(info.bvid, (res) => {
      data.api = res;
      renderBadge(info, data);
    });
  }

  function scan() {
    if (!config.enabled || scanning || !document.body) return;
    scanning = true;
    try {
        eachRoot((root) => {
          ensureStyle(root);
          // 卡片被替换成广告等没有数据的形态时，清掉残留角标
          root.querySelectorAll('.bcs-badge').forEach((badge) => {
            const card = badge.closest(CARD_SELECTOR);
            if (
              !card ||
              (!card.querySelector('.bili-video-card__stats--item') &&
                !card.querySelector('.bili-cover-card__stat') &&
                !card.querySelector('.video-stat') &&
                !card.querySelector('.playinfo') &&
                !card.querySelector('a[href*="/video/"]'))
            ) {
              badge.remove();
            }
          });
          root.querySelectorAll(CARD_SELECTOR).forEach(processCard);
      });
    } finally {
      scanning = false;
    }
  }

  function clearBadges() {
      eachRoot((root) => {
        root.querySelectorAll('.bcs-badge').forEach((b) => b.remove());
        root.querySelectorAll('[data-bcs-state]').forEach((c) => {
          delete c.dataset.bcsState;
        });
    });
  }

  /* =========================================================================
   * 7. 排序
   * ======================================================================= */
  function metricOf(card) {
    const data = cardData.get(card) || {};
    const api = data.api && data.api.ok ? data.api : null;
    const domPlay = data.info ? parseCount(data.info.dom.play) : null;
    switch (config.sortBy) {
      case 'view':
        return api && api.view != null ? api.view : domPlay;
      case 'like':
        return api && api.like != null ? api.like : null;
      case 'ratio':
        return api && api.view > 0 && api.like != null ? api.like / api.view : null;
      default:
        return null;
    }
  }

  function applySort() {
    if (!config.enabled || config.sortBy === 'none') return 0;
    const groups = new Map();
      eachRoot((root) => {
        root.querySelectorAll(CARD_SELECTOR).forEach((card) => {
          let unit = card;
          const parent = card.parentElement;
          if (parent && /(^|\s)col_/.test(parent.className)) unit = parent;
          const container = unit.parentElement;
          if (!container) return;
          if (!groups.has(container)) groups.set(container, []);
          const list = groups.get(container);
          if (list.indexOf(unit) === -1) list.push(unit);
        });
    });

    let sortedGroups = 0;
    groups.forEach((units, container) => {
      if (units.length < 3) return;
      const scored = units.map((u) => {
          const card = u.matches(CARD_SELECTOR) ? u : u.querySelector(CARD_SELECTOR);
        return { unit: u, card, value: card ? metricOf(card) : null };
      });
      // 数据缺失的卡片排在最后，而不是放弃整个列表
      const known = scored.filter((s) => s.value != null);
      if (known.length < 2) return;
      scored.sort((a, b) => {
        const av = a.value == null ? -Infinity : a.value;
        const bv = b.value == null ? -Infinity : b.value;
        return bv - av;
      });
      const fragment = document.createDocumentFragment();
      scored.forEach((s) => fragment.appendChild(s.unit));
      container.appendChild(fragment);
      sortedGroups += 1;
    });
    return sortedGroups;
  }

  /* =========================================================================
   * 8. 设置窗口
   * ======================================================================= */
  const HOST_ID = 'bcs-config-host';
  let modalApi = null;

  const MODAL_CSS = `
    :host { all: initial; }
    .mask {
      position: fixed; inset: 0; z-index: 2147483001;
      background: rgba(0, 0, 0, .45);
      display: flex; align-items: center; justify-content: center;
      font: 13px/1.6 -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      color: #18191c;
    }
    .panel {
      width: 420px; max-width: calc(100vw - 32px); max-height: calc(100vh - 48px);
      overflow: auto; background: #fff; border-radius: 12px;
      box-shadow: 0 12px 48px rgba(0, 0, 0, .28);
      padding: 18px 20px 16px;
    }
    .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
    .title { font-size: 15px; font-weight: 600; }
    .sub { color: #9499a0; font-size: 12px; margin-bottom: 12px; }
    .close { border: none; background: transparent; font-size: 18px; line-height: 1; color: #9499a0; cursor: pointer; padding: 4px; }
    .close:hover { color: #18191c; }
    section { border-top: 1px solid #f1f2f3; padding: 12px 0; }
    section:first-of-type { border-top: none; }
    h4 { margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #18191c; }
    label.row { display: flex; align-items: center; gap: 8px; padding: 3px 0; cursor: pointer; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 10px; }
    select, input[type="range"] { font: inherit; }
    select { padding: 3px 6px; border: 1px solid #e3e5e7; border-radius: 6px; background: #fff; }
    input[type="range"] { width: 130px; vertical-align: middle; }
    .inline { display: flex; align-items: center; gap: 8px; padding: 3px 0; }
    .inline > span:first-child { min-width: 62px; color: #61666d; }
    .btns { display: flex; flex-wrap: wrap; gap: 8px; }
    button.act {
      border: 1px solid #e3e5e7; background: #f6f7f8; color: #18191c;
      border-radius: 6px; padding: 5px 12px; font: inherit; cursor: pointer;
    }
    button.act:hover { background: #eef0f2; }
    .foot { display: flex; justify-content: flex-end; gap: 8px; padding-top: 14px; }
    .primary { background: #00a1d6; border-color: #00a1d6; color: #fff; }
    .primary:hover { background: #00b5e5; }
    .hint { color: #9499a0; font-size: 12px; margin-top: 6px; }
    .status { color: #00a1d6; font-size: 12px; min-height: 16px; }
  `;

  function openConfig() {
    if (document.getElementById(HOST_ID)) {
      if (modalApi && modalApi.refresh) modalApi.refresh();
      return;
    }
    const host = document.createElement('div');
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>${MODAL_CSS}</style>
      <div class="mask">
        <div class="panel" role="dialog" aria-label="B站封面外显数据增强 设置">
          <div class="head">
            <div class="title">B站封面外显数据增强</div>
            <button class="close" type="button" title="关闭">×</button>
          </div>
          <div class="sub">v${VERSION} · 作者 ${AUTHOR} · 设置保存后生效</div>

          <section>
            <h4>基本</h4>
            <label class="row"><input type="checkbox" data-key="enabled">启用脚本</label>
            <label class="row"><input type="checkbox" data-key="useApi">接口增强（点赞 / 投币 / 收藏 / 赞播比 / 失效检测）</label>
            <label class="row"><input type="checkbox" data-key="markInvalid">标记失效视频</label>
          </section>

          <section>
            <h4>角标显示</h4>
            <div class="grid">
              <label class="row"><input type="checkbox" data-field="play">播放量</label>
              <label class="row"><input type="checkbox" data-field="danmaku">弹幕数</label>
              <label class="row"><input type="checkbox" data-field="like">点赞</label>
              <label class="row"><input type="checkbox" data-field="coin">投币</label>
              <label class="row"><input type="checkbox" data-field="favorite">收藏</label>
              <label class="row"><input type="checkbox" data-field="ratio">赞播比</label>
              <label class="row"><input type="checkbox" data-field="duration">时长</label>
            </div>
            <div class="inline"><span>位置</span>
              <select data-key="position">
                <option value="left-bottom">左下角</option>
                <option value="left-top">左上角</option>
                <option value="right-bottom">右下角</option>
                <option value="right-top">右上角</option>
              </select>
            </div>
            <div class="inline"><span>透明度</span>
              <input type="range" data-key="opacity" min="0.3" max="1" step="0.02">
              <span class="opacity-val"></span>
            </div>
            <div class="hint">时长只在封面本身没有时长时显示，避免和 B 站原生时长重复。</div>
          </section>

          <section>
            <h4>排序</h4>
            <div class="inline"><span>排序依据</span>
              <select data-key="sortBy">
                <option value="none">不排序</option>
                <option value="view">播放量</option>
                <option value="like">点赞</option>
                <option value="ratio">赞播比</option>
              </select>
            </div>
            <div class="btns" style="margin-top:6px">
              <button class="act" type="button" data-act="sort">立即重排当前页</button>
            </div>
            <div class="hint">重排只调整卡片顺序，不改变 B 站数据；数据不全的列表会自动跳过。</div>
          </section>

          <section>
            <h4>维护</h4>
            <div class="btns">
              <button class="act" type="button" data-act="rescan">立即重扫</button>
              <button class="act" type="button" data-act="clear">清除接口缓存</button>
              <button class="act" type="button" data-act="reset">恢复默认</button>
            </div>
            <div class="status"></div>
          </section>

          <div class="foot">
            <button class="act" type="button" data-act="cancel">取消</button>
            <button class="act primary" type="button" data-act="save">保存并关闭</button>
          </div>
        </div>
      </div>
    `;
    document.documentElement.appendChild(host);

    const $ = (sel) => shadow.querySelector(sel);
    const $$ = (sel) => Array.from(shadow.querySelectorAll(sel));
    const statusEl = $('.status');
    const opacityVal = $('.opacity-val');

    function status(text) {
      statusEl.textContent = text || '';
      if (text) {
        setTimeout(() => {
          if (statusEl.textContent === text) statusEl.textContent = '';
        }, 2600);
      }
    }

    function syncFromConfig() {
      $$('input[data-key]').forEach((el) => {
        const key = el.dataset.key;
        if (el.type === 'checkbox') el.checked = !!config[key];
        else el.value = config[key];
      });
      $$('input[data-field]').forEach((el) => {
        el.checked = !!config.fields[el.dataset.field];
      });
      $('select[data-key="position"]').value = config.position;
      $('select[data-key="sortBy"]').value = config.sortBy;
      $('input[data-key="opacity"]').value = String(config.opacity);
      opacityVal.textContent = `${Math.round(config.opacity * 100)}%`;
    }

    function collect() {
      const next = Object.assign({}, config, { fields: Object.assign({}, config.fields) });
      $$('input[data-key]').forEach((el) => {
        const key = el.dataset.key;
        if (el.type === 'checkbox') next[key] = el.checked;
      });
      $$('input[data-field]').forEach((el) => {
        next.fields[el.dataset.field] = el.checked;
      });
      next.position = $('select[data-key="position"]').value;
      next.sortBy = $('select[data-key="sortBy"]').value;
      next.opacity = parseFloat($('input[data-key="opacity"]').value) || DEFAULTS.opacity;
      return next;
    }

    function commit(next) {
      config = mergeConfig(next);
      writeStore(CONFIG_KEY, config);
      clearBadges();
      if (config.enabled) scan();
    }

    function closeConfig() {
      document.removeEventListener('keydown', escHandler, true);
      host.remove();
      modalApi = null;
    }

    function escHandler(e) {
      if (e.key === 'Escape') closeConfig();
    }

    $('input[data-key="opacity"]').addEventListener('input', (e) => {
      opacityVal.textContent = `${Math.round(parseFloat(e.target.value) * 100)}%`;
    });

    shadow.querySelector('.close').addEventListener('click', closeConfig);
    shadow.querySelector('.mask').addEventListener('click', (e) => {
      if (e.target === shadow.querySelector('.mask')) closeConfig();
    });

    $$('button.act').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'cancel') return closeConfig();
        if (act === 'save') {
          commit(collect());
          closeConfig();
          return;
        }
        if (act === 'sort') {
          commit(collect());
          const n = applySort();
          status(n ? `已重排 ${n} 个列表` : '当前页没有可重排的列表');
          return;
        }
        if (act === 'rescan') {
          commit(collect());
          scan();
          status('已重新扫描');
          return;
        }
        if (act === 'clear') {
          cache = {};
          cacheDirty = true;
          saveCache();
          clearBadges();
          scan();
          status('接口缓存已清除');
          return;
        }
        if (act === 'reset') {
          config = mergeConfig(DEFAULTS);
          writeStore(CONFIG_KEY, config);
          syncFromConfig();
          clearBadges();
          scan();
          status('已恢复默认设置');
        }
      });
    });

    document.addEventListener('keydown', escHandler, true);

    modalApi = { refresh: syncFromConfig };
    syncFromConfig();
  }

  /* =========================================================================
   * 9. 启动与监听
   * ======================================================================= */
  let scanTimer = null;
  function scheduleScan(delay) {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scan, delay == null ? 300 : delay);
  }

  const observedRoots = new WeakSet();
  function startObserver(root) {
    const target = root === document ? document.body : root;
    if (!target || observedRoots.has(target)) return;
    const observer = new MutationObserver(() => scheduleScan(300));
    observer.observe(target, { childList: true, subtree: true });
    observedRoots.add(target);
  }

  let lastUrl = location.href;
  function watchUrl() {
    if (location.href === lastUrl) return;
    lastUrl = location.href;
    scheduleScan(400);
    scheduleScan(1200);
  }

  function boot() {
    eachRoot((root) => {
      ensureStyle(root);
      startObserver(root);
    });
    scan();
    setInterval(() => {
      watchUrl();
      if (!config.enabled) return;
      eachRoot((root) => {
        if (!root.querySelector(`#${STYLE_ID}`)) ensureStyle(root);
        startObserver(root);
      });
      saveCache();
    }, 1000);

    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('设置', openConfig);
      GM_registerMenuCommand('立即重扫', () => {
        clearBadges();
        scan();
      });
      GM_registerMenuCommand('清除接口缓存', () => {
        cache = {};
        cacheDirty = true;
        saveCache();
        clearBadges();
        scan();
      });
    }

    console.info(
      `%c B站封面外显数据增强 v${VERSION} %c 作者：${AUTHOR} · ${AUTHOR_URL} `,
      'background:#fb7299;color:#fff;padding:2px 6px;border-radius:4px 0 0 4px;',
      'background:#e8e8e8;color:#111;padding:2px 6px;border-radius:0 4px 4px 0;'
    );
  }

  try {
    window.BiliCoverStats = {
      version: VERSION,
      get config() {
        return config;
      },
      scan,
      sort: applySort,
      openConfig,
      toggle() {
        config.enabled = !config.enabled;
        writeStore(CONFIG_KEY, config);
        clearBadges();
        if (config.enabled) scan();
        return config.enabled;
      },
      clearCache() {
        cache = {};
        cacheDirty = true;
        saveCache();
      }
    };
  } catch (e) {
    /* 忽略 */
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();