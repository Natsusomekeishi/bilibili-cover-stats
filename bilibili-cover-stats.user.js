// ==UserScript==
// @name         B站封面外显数据增强（羊阿闹）
// @name:zh-CN   B站封面外显数据增强
// @namespace    https://github.com/Natsusomekeishi/bilibili-cover-stats
// @version      0.1.0
// @description  在 B 站视频封面与列表卡片上直接外显播放量、弹幕数、时长等数据，无需点进视频即可快速判断内容。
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
// @grant        none
// @noframes
// ==/UserScript==

/*
 * B站封面外显数据增强
 * 作者：羊阿闹    B 站：https://space.bilibili.com/23785358
 * 仓库：https://github.com/Natsusomekeishi/bilibili-cover-stats
 * 协议：GPL-3.0-or-later
 *
 * 当前为 v0.1.0 项目骨架：元数据、配置结构与调试入口已就位，
 * 具体的封面数据采集与渲染逻辑见 README 中的「功能规划」，待后续版本实现。
 */

(function () {
  'use strict';

  const VERSION = '0.1.0';
  const AUTHOR = '羊阿闹';
  const AUTHOR_URL = 'https://space.bilibili.com/23785358';

  const CONFIG = {
    enabled: true,
    showPlay: true,
    showDanmaku: false,
    showDuration: true,
    badgePosition: 'bottom-right',
    badgeOpacity: 0.85
  };

  // TODO: 在首页推荐、搜索页、热门、排行榜、UP 主空间等视频卡片上渲染数据角标
  function scan() {
    if (!CONFIG.enabled) return;
  }

  // TODO: 监听 SPA 路由切换与列表异步加载，自动补扫新增卡片
  function startObserver() {}

  function boot() {
    console.info(
      `%c B站封面外显数据增强 v${VERSION} %c 作者：${AUTHOR} · ${AUTHOR_URL} %c 当前为骨架版本，功能开发中 `,
      'background:#fb7299;color:#fff;padding:2px 6px;border-radius:4px 0 0 4px;',
      'background:#e8e8e8;color:#111;padding:2px 6px;',
      'background:#111;color:#fff;padding:2px 6px;border-radius:0 4px 4px 0;'
    );

    if (!CONFIG.enabled) return;

    scan();
    startObserver();
  }

  // 便于调试：在控制台执行 BiliCoverStats.scan()
  try {
    window.BiliCoverStats = {
      version: VERSION,
      config: CONFIG,
      scan
    };
  } catch (e) {
    /* ignore */
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();