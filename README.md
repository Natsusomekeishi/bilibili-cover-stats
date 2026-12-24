# B站封面外显数据增强（Tampermonkey）

> 在 B 站首页、搜索、热门等列表卡片的封面左上角叠加点赞、投币、收藏等数据，不用点进视频也能快速判断内容。
> 作者：**羊阿闹** · GitHub：<https://github.com/Natsusomekeishi> · B 站：<https://space.bilibili.com/23785358>

## 项目信息

| 项目 | 内容 |
| --- | --- |
| 脚本名称 | B站封面外显数据增强 |
| 当前版本 | v0.4.0 |
| 作者 | 羊阿闹 |
| GitHub 仓库 | <https://github.com/Natsusomekeishi/bilibili-cover-stats> |
| B 站主页 | <https://space.bilibili.com/23785358> |
| 适用站点 | `www.bilibili.com`、`search.bilibili.com`、`space.bilibili.com` |
| 开源协议 | [GPL-3.0-or-later](./LICENSE) |

---

## 功能

- **封面数据角标**：统一显示在卡片封面**左上角**，默认展示 `赞 点赞 · 币 投币 · 藏 收藏`
- **接口增强**：通过 B 站 web 接口补全点赞、投币、收藏、赞播比与失效状态（始终启用）
- **显示项可调**：可在设置里额外勾选播放量、弹幕数、赞播比、时长
- **失效标记**：接口返回稿件不可见时，角标变红并显示「失效」
- **自动适配**：监听 SPA 路由切换与列表异步加载，新增卡片自动补扫
- **设置窗口**：脚本管理器菜单「设置」打开，无需改代码

### 支持的页面与扩展

| 页面 / 扩展 | 卡片 | 状态 |
| --- | --- | --- |
| 首页推荐 | `.bili-video-card` | 支持 |
| 搜索结果 | `.bili-video-card`（含 `.col_*` 栅格） | 支持 |
| 热门 | `.video-card`（`.video-card__content`） | 支持 |
| 视频页右侧相关推荐 | `.video-page-card-small` | 支持（小卡最多显示 2 项） |
| UP 主空间投稿 | `.bili-video-card` + `.bili-cover-card` | 支持（角标在左上角，不与底部原生统计重叠） |
| BewlyBewly 首页 / 搜索等 | shadow DOM 内的 `.video-card` | 支持（自动进入 `#bewly` 的 shadow DOM） |
| BewlyBewly 切换回「BiliBili 原版首页」 | iframe 内的原版首页 | 支持（脚本不再限制只在顶层窗口运行） |

## 安装

1. 安装任意用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。
2. 点击 [安装脚本](https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js)，在脚本管理器弹窗中点击「安装」。
3. 打开 <https://www.bilibili.com/>，脚本自动运行。

脚本已配置 `@updateURL` / `@downloadURL`，后续版本发布后会在脚本管理器检查更新时自动获取。

## 设置

在浏览器工具栏的脚本管理器图标上点击，脚本菜单里选择：

- **设置** —— 打开配置窗口（启用开关、位置与适配说明、显示项、透明度、缓存清理）
- **立即重扫** —— 清掉现有角标并重新扫描当前页
- **清除接口缓存** —— 丢弃已缓存的接口数据

配置保存在脚本管理器的存储中（`GM_setValue`），无脚本管理器时回退到 `localStorage`。

## 数据与隐私

- 默认优先读取页面已有的统计文本，同时请求 `api.bilibili.com/x/web-interface/view` 补全点赞/投币/收藏等
- 请求携带浏览器现有登录态，仅用于读取公开统计；请求间隔约 0.4 秒，结果缓存 6 小时
- 触发风控（-352 / -412）时自动暂停 1 分钟再继续
- 不采集、不上传任何个人数据

## 开发说明

- 脚本入口：`bilibili-cover-stats.user.js`
- 配置项默认值位于 `DEFAULTS`，为 `config`
- 控制台调试：
  - `BiliCoverStats.scan()` —— 立即扫描
  - `BiliCoverStats.openConfig()` —— 打开设置窗口
  - `BiliCoverStats.toggle()` —— 启用 / 停用
  - `BiliCoverStats.clearCache()` —— 清除接口缓存

## 文件

- `bilibili-cover-stats.user.js` —— 用户脚本本体
- `README.md` —— 项目说明
- `LICENSE` —— GPL-3.0 开源协议全文

## 更新日志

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

## 免责声明

- 与哔哩哔哩（bilibili）官方无关，仅供个人学习与浏览便利使用
- 本仓库代码以 [GPL-3.0-or-later](./LICENSE) 协议开源