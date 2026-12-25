# B站封面外显数据增强（Tampermonkey）

<p align="center">
  <img src="https://img.shields.io/badge/Version-v1.0.0-00a1d6?style=flat-square" alt="版本">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=flat-square" alt="协议">
  <a href="https://greasyfork.org/zh-CN/scripts/612758"><img src="https://img.shields.io/badge/Greasy%20Fork-612758-fb7299?style=flat-square" alt="Greasy Fork"></a>
</p>

> 在 B 站首页、搜索、热门、空间等列表卡片的封面角标叠加播放、弹幕、点赞、投币、收藏、评论、分享、互动率等数据，不用点进视频也能快速判断内容。
>
> 作者：**羊阿闹** · GitHub：[Natsusomekeishi](https://github.com/Natsusomekeishi) · B 站：[https://space.bilibili.com/23785358](https://space.bilibili.com/23785358)

## 📌 项目信息

| 项目 | 内容 |
| --- | --- |
| 脚本名称 | B站封面外显数据增强 |
| 脚本标识 | `bilibili-cover-stats` |
| 当前版本 | v1.0.0 |
| 作者 | 羊阿闹 |
| GitHub 仓库 | [bilibili-cover-stats](https://github.com/Natsusomekeishi/bilibili-cover-stats) |
| Greasy Fork | [612758](https://greasyfork.org/zh-CN/scripts/612758) |
| B 站主页 | [羊阿闹](https://space.bilibili.com/23785358) |
| 适用站点 | `www.bilibili.com`、`search.bilibili.com`、`space.bilibili.com` |
| 开源协议 | [GPL-3.0-or-later](./LICENSE) |

---

## ✨ 功能

- **封面数据角标**：在首页、搜索、热门、视频页推荐、UP 主空间等列表卡片的封面角标显示视频数据，不点进视频也能快速判断内容
- **显示项可配置**：默认显示 `赞 点赞 · 币 投币 · 藏 收藏`，可在设置中额外开启 `播 播放`、`弹 弹幕`、`评 评论`、`享 分享`、`互 互动率`
- **接口增强**：优先读取页面已有统计文本，同时通过 B 站 web 接口补全点赞、投币、收藏、评论、分享、互动率与失效状态
- **角标位置**：支持左上角 / 右上角 / 左下角 / 右下角（默认左上角），窗口尺寸变化时自动重新对齐
- **聚合显示与失效标记**：角标过长时自动限制宽度，鼠标悬停时文字快速滚动到最右端；失效稿件角标变红并显示「失效」
- **页面开关**：首页、搜索、热门、视频页推荐、UP 主空间可分别开关，默认全部开启
- **BewlyBewly 适配**：兼容 BewlyBewly 的 shadow DOM 与原版首页 iframe，可独立关闭
- **自动适配**：监听 SPA 路由切换与列表异步加载，新增卡片自动补扫

## 📦 安装

### 方式一：从 Greasy Fork 安装（推荐）

1. 安装任意用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。
2. 打开 [Greasy Fork 脚本页](https://greasyfork.org/zh-CN/scripts/612758)，点击「安装此脚本」。
3. 打开 <https://www.bilibili.com/>，脚本自动运行。

### 方式二：从 GitHub 安装

1. 安装任意用户脚本管理器。
2. 点击 [安装脚本](https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js)，在脚本管理器弹窗中点击「安装」。
3. 打开 <https://www.bilibili.com/>，脚本自动运行。

脚本已配置 `@updateURL` / `@downloadURL`，后续版本发布后会在脚本管理器检查更新时自动获取。

## 🧭 使用说明

### 设置

- 在浏览器工具栏的脚本管理器图标上点击，脚本菜单里选择：
  - **设置** —— 打开配置窗口（启用脚本、BewlyBewly 适配、角标位置、显示页面、显示项、透明度、缓存与计数）
  - **刷新该页面数据** —— 清掉现有角标并重新扫描当前页
  - **清除缓存** —— 丢弃已缓存的接口数据
- 配置窗口顶部的版本号可点击打开 GitHub 仓库，作者「羊阿闹」可打开 B 站主页
- 配置窗口「其他」区块底部会显示「已累计读取 XX 次视频数据」：该计数独立存储，清除缓存不会重置，刷新 / 重扫页面会继续累加
- 配置保存在脚本管理器的存储中（`GM_setValue`）；无脚本管理器时回退到 `localStorage`

### 数据与隐私

- 默认优先读取页面已有的统计文本，同时请求 `api.bilibili.com/x/web-interface/view` 补全点赞 / 投币 / 收藏等
- 请求携带浏览器现有登录态，仅用于读取公开统计；请求间隔约 0.4 秒，结果缓存 6 小时
- 触发风控（-352 / -412）时自动暂停 1 分钟再继续
- 不采集、不上传任何个人数据

### 适配页面

| 页面 / 扩展 | 卡片 | 状态 |
| --- | --- | --- |
| 首页推荐 | `.bili-video-card` | 支持 |
| 搜索结果 | `.bili-video-card`（含 `.col_*` 栅格） | 支持 |
| 热门 | `.video-card`（`.video-card__content`） | 支持 |
| 视频页右侧相关推荐 | `.video-page-card-small` | 支持（过长时悬停自动滚动显示完整内容） |
| UP 主空间投稿 | `.bili-video-card` + `.bili-cover-card` | 支持 |
| BewlyBewly 首页 / 搜索等 | shadow DOM 内的 `.video-card` | 支持（自动进入 `#bewly` 的 shadow DOM） |
| BewlyBewly 切换回「BiliBili 原版首页」 | iframe 内的原版首页 | 支持（不限制只在顶层窗口运行） |

## 🛠️ 开发说明

- **入口与调试**：脚本入口 `bilibili-cover-stats.user.js`；控制台可用 `BiliCoverStats.version`、`.config`、`.scan()`、`.openConfig()`、`.toggle()`、`.clearCache()`
- **配置与默认值**：`DEFAULTS` 定义默认配置，当前配置版本 `CONFIG_VERSION = 5`；存储键 `bcs:config`，无 GM 存储时回退 `localStorage`
- **默认显示与页面**：`DEFAULT_FIELDS` 默认开启 `like / coin / favorite`；`DEFAULT_PAGES` 默认开启 `home / search / popular / video / space`
- **接口缓存**：存储键 `bcs:cache`，缓存 6 小时、最多 400 条；请求间隔 `API_GAP = 420ms`、超时 `API_TIMEOUT = 8000ms`
- **角标渲染**：角标挂在卡片根节点并按封面位置定位，避免悬停角标时触发封面预览；按显示项拼接 `ico + 数值`，超长时限制宽度并悬停滚动
- **页面扫描**：按页面类型选择卡片选择器；监听路由切换、DOM 变化与窗口尺寸变化，清空 / 重扫时同步清理残留角标
- **BewlyBewly 适配**：扫描 `#bewly` 的 shadow DOM，并兼容原版首页 iframe；关闭适配时也会清理残留角标
- **互动率计算**：按 B 站规则 `（点赞 + 投币 + 收藏 + 评论 + 分享 + 弹幕）÷ 播放量 × 100%`
- **菜单与计数**：通过 `GM_registerMenuCommand` 注册设置 / 刷新 / 清除缓存；累计读取次数独立于 `bcs:cache` 存储

## 📁 文件

- `bilibili-cover-stats.user.js` —— 用户脚本本体
- `README.md` —— 项目说明（开发与维护文档）
- `greasyfork.md` —— Greasy Fork 脚本介绍（发布用）
- `LICENSE` —— GPL-3.0 开源协议全文
## 📝 更新日志

### v1.0.0

- 已发布至 Greasy Fork：<https://greasyfork.org/zh-CN/scripts/612758>
- 角标改挂在卡片根节点并按封面位置定位：鼠标悬停在角标上不再触发封面悬停（视频播放预览、稍后再看浮标等封面动作）
- 窗口尺寸变化时自动重新对齐角标位置
- 默认显示项调整为 点赞、投币、收藏
- 版本号定为 1.0.0

### v0.5.1

- 角标位置改为单选框下拉（左上 / 右上 / 左下 / 右下）
- 新增「显示页面」多选开关：首页、搜索、热门、视频页推荐、UP 主空间（默认全开）
- 「启用脚本」下方新增 BewlyBewly 适配独立开关（默认开）
- 显示项新增评论（评）、分享（享）、互动率（互），移除时长；播放改为「播」；默认全部开启
- 互动率按 B 站规则计算
- 角标过长时限制宽度使左右留白一致，悬停自动滚动到最右端并在末尾保留内边距
- 设置窗口：标题作者/版本可点击跳转；「维护」改为「其他」；按钮改名为「刷新该页面数据 / 清除缓存 / 恢复默认配置」；新增「已累计读取 XX 次视频数据」计数（清缓存不重置、重扫累加）
- 移除“设置保存后生效”与适配说明文字

### v0.4.0

- 设置窗口精简：去掉「基本」标题与接口增强、失效标记开关，只保留「启用脚本」
- 新增「位置与适配」区块：说明角标固定左上角，并列出已适配页面与扩展
- 移除排序功能（排序依据、立即重排及相关配置）
- 角标位置统一为左上角；修复热门页角标掉到封面下方的问题
- 默认显示项改为点赞、投币、收藏
- 去掉 `@noframes`：兼容 BewlyBewly 的「BiliBili 原版首页」iframe

### v0.3.0

- 兼容 BewlyBewly：自动进入 `#bewly` 的 shadow DOM 扫描卡片、注入样式并监听变化
- 支持 UP 主空间投稿卡片（`.bili-cover-card`）；封面自带底部统计时角标自动移到顶部，避免重叠

### v0.2.0

- 实现封面数据角标：播放量、弹幕数、点赞、投币、收藏、赞播比、时长
- 接口增强：按 BV 号读取统计数据，带 6 小时缓存与风控暂停
- 失效视频标记
- 设置窗口（脚本管理器菜单「设置」），支持位置、透明度、显示项、缓存与重扫
- 适配首页推荐、搜索、热门、视频页相关推荐

### v0.1.0

- 创建项目骨架：标准用户脚本元数据、基础配置、调试入口
- 脚本头像（`@icon`）使用 B 站官方 Logo

## 🔒 免责声明

- 与哔哩哔哩（bilibili）官方无关，仅供个人学习与浏览便利使用
- 本仓库代码以 [GPL-3.0-or-later](./LICENSE) 协议开源
