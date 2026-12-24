# B站封面外显数据增强（Tampermonkey）

> 在 B 站首页、搜索、热门等列表卡片的封面上直接叠加播放量、弹幕数、点赞等数据，不用点进视频也能快速判断内容。
> 作者：**羊阿闹** · GitHub：<https://github.com/Natsusomekeishi> · B 站：<https://space.bilibili.com/23785358>

## 项目信息

| 项目 | 内容 |
| --- | --- |
| 脚本名称 | B站封面外显数据增强 |
| 当前版本 | v0.3.0 |
| 作者 | 羊阿闹 |
| GitHub 仓库 | <https://github.com/Natsusomekeishi/bilibili-cover-stats> |
| B 站主页 | <https://space.bilibili.com/23785358> |
| 适用站点 | `www.bilibili.com`、`search.bilibili.com`、`space.bilibili.com` |
| 开源协议 | [GPL-3.0-or-later](./LICENSE) |

---

## 功能

- **封面数据角标**：在卡片封面角落叠加 `▶ 播放 · 弹 弹幕 · 赞 点赞`，位置、透明度、显示项可调
- **接口增强**（可在设置中关闭）：通过 B 站 web 接口补全点赞、投币、收藏、赞播比、失效状态
- **赞播比**：点赞 ÷ 播放，快速判断「叫好又叫座」的程度
- **失效标记**：接口返回稿件不可见时，角标变红并显示「失效」
- **排序**：可按播放量、点赞、赞播比重排当前页列表（数据缺失的卡片排在最后）
- **自动适配**：监听 SPA 路由切换与列表异步加载，新增卡片自动补扫
- **设置窗口**：脚本管理器菜单「设置」打开，无需改代码

### 支持的页面

| 页面 | 卡片 | 状态 |
| --- | --- | --- |
| 首页推荐 | `.bili-video-card` | 支持 |
| 搜索结果 | `.bili-video-card`（含 `.col_*` 栅格） | 支持，可重排 |
| 热门 | `.video-card` | 支持 |
| 视频页右侧相关推荐 | `.video-page-card-small` | 支持（小卡最多显示 2 项） |
| UP 主空间投稿 | `.bili-video-card` + `.bili-cover-card` | 支持，角标自动移到顶部，避开封面自带的底部统计 |
| BewlyBewly 改造后的首页 / 搜索等 | shadow DOM 内的 `.video-card` | 支持（自动进入 `#bewly` 的 shadow DOM 扫描与注入样式） |

## 安装

1. 安装任意用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。
2. 点击 [安装脚本](https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js)，在脚本管理器弹窗中点击「安装」。
3. 打开 <https://www.bilibili.com/>，脚本自动运行。

脚本已配置 `@updateURL` / `@downloadURL`，后续版本发布后会在脚本管理器检查更新时自动获取。

## 设置

在浏览器工具栏的脚本管理器图标上点击，脚本菜单里选择：

- **设置** —— 打开配置窗口（启用开关、显示项、角标位置、透明度、排序依据、缓存清理）
- **立即重扫** —— 清掉现有角标并重新扫描当前页
- **清除接口缓存** —— 丢弃已缓存的接口数据

配置保存在脚本管理器的存储中（`GM_setValue`），无脚本管理器时回退到 `localStorage`。

## 数据与隐私

- 默认优先读取页面已有的统计文本（不额外请求）
- 开启「接口增强」后会请求 `api.bilibili.com/x/web-interface/view`，携带浏览器现有登录态，仅用于读取公开统计；请求间隔约 0.4 秒，结果缓存 6 小时
- 触发风控（-352 / -412）时自动暂停 1 分钟再继续
- 不采集、不上传任何个人数据

## 开发说明

- 脚本入口：`bilibili-cover-stats.user.js`
- 配置项默认值位于 `DEFAULTS`，为 `config`
- 控制台调试：
  - `BiliCoverStats.scan()` —— 立即扫描
  - `BiliCoverStats.sort()` —— 按当前排序规则重排
  - `BiliCoverStats.openConfig()` —— 打开设置窗口
  - `BiliCoverStats.toggle()` —— 启用 / 停用
  - `BiliCoverStats.clearCache()` —— 清除接口缓存

## 文件

- `bilibili-cover-stats.user.js` —— 用户脚本本体
- `README.md` —— 项目说明
- `LICENSE` —— GPL-3.0 开源协议全文

## 更新日志

### v0.3.0

- 兼容 BewlyBewly：自动进入 `#bewly` 的 shadow DOM 扫描卡片、注入样式并监听变化
- 支持 UP 主空间投稿卡片（`.bili-cover-card`）；封面自带底部统计时角标自动移到顶部，避免重叠

### v0.2.0

- 实现封面数据角标：播放量、弹幕数、点赞、投币、收藏、赞播比、时长
- 接口增强：按 BV 号读取统计数据，带 6 小时缓存与风控暂停
- 失效视频标记
- 按播放量 / 点赞 / 赞播比重排当前页
- 设置窗口（脚本管理器菜单「设置」），支持位置、透明度、显示项、缓存与重扫
- 适配首页推荐、搜索、热门、视频页相关推荐；UP 主空间卡片自动跳过

### v0.1.0

- 创建项目骨架：标准用户脚本元数据、基础配置、调试入口
- 脚本头像（`@icon`）使用 B 站官方 Logo

## 免责声明

- 与哔哩哔哩（bilibili）官方无关，仅供个人学习与浏览便利使用
- 本仓库代码以 [GPL-3.0-or-later](./LICENSE) 协议开源