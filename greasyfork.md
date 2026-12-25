# B站封面外显数据增强

> 在 B 站首页、搜索、热门、UP 主空间等列表卡片的封面角标直接显示播放、弹幕、点赞、投币、收藏、评论、分享、互动率等数据，不用点进视频也能快速判断内容质量。

**作者**：[羊阿闹](https://space.bilibili.com/23785358) · **GitHub**：[bilibili-cover-stats](https://github.com/Natsusomekeishi/bilibili-cover-stats) · **Greasy Fork**：[612758](https://greasyfork.org/zh-CN/scripts/612758)

---

## ✨ 功能亮点

- **封面直接看数据**：在列表卡片封面上叠加视频数据角标，刷首页、搜索、热门时快速判断内容
- **默认显示点赞 / 投币 / 收藏**：简洁不拥挤，可在设置中额外开启播放、弹幕、评论、分享、互动率
- **B 站接口增强**：优先读取页面已有统计文本，并通过 B 站 web 接口补全点赞、投币、收藏、评论、分享、互动率与失效状态
- **失效视频标记**：接口返回稿件不可见时，角标变红并显示「失效」
- **角标位置可调**：支持左上角 / 右上角 / 左下角 / 右下角（默认左上角），窗口尺寸变化时自动重新对齐
- **超长自动滚动**：角标过长时自动限制宽度，鼠标悬停时文字快速滚动到最右端，方便查看完整数据
- **显示页面可开关**：首页、搜索、热门、视频页推荐、UP 主空间可分别开关
- **BewlyBewly 适配**：兼容 BewlyBewly 的 shadow DOM 与原版首页 iframe，可独立关闭
- **自动适配动态页面**：监听 SPA 路由切换与列表异步加载，新增卡片自动补扫

## 📦 安装

1. 安装任意用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。
2. 打开 [Greasy Fork 脚本页](https://greasyfork.org/zh-CN/scripts/612758)，点击「安装此脚本」。
3. 打开 <https://www.bilibili.com/>，浏览首页、搜索、热门或任意 UP 主空间即可看到封面角标。

也可以从 [GitHub 安装脚本](https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js)。脚本已配置自动更新地址，后续版本可在脚本管理器中检查更新。

## ⚙️ 使用说明

### 打开设置

点击浏览器工具栏中的脚本管理器图标，在脚本菜单中选择：

- **设置** —— 打开配置窗口
- **刷新该页面数据** —— 清除当前页角标并重新扫描
- **清除缓存** —— 丢弃已缓存的接口数据

配置窗口顶部可点击版本号打开 GitHub 仓库，点击「羊阿闹」打开 B 站主页。

### 可配置项

| 设置项 | 说明 |
| --- | --- |
| 启用脚本 | 总开关，默认开启 |
| BewlyBewly 适配 | 是否扫描 BewlyBewly 的 shadow DOM，默认开启 |
| 角标位置 | 左上角 / 右上角 / 左下角 / 右下角，默认左上角 |
| 显示页面 | 首页、搜索、热门、视频页推荐、UP 主空间，默认全部开启 |
| 显示项 | 播放、弹幕、点赞、投币、收藏、评论、分享、互动率；默认显示点赞、投币、收藏 |
| 透明度 | 调整角标整体透明度 |
| 其他 | 刷新该页面数据、清除缓存、恢复默认配置；底部显示「已累计读取 XX 次视频数据」（清除缓存不会重置） |

### 互动率计算

按 B 站规则计算：`（点赞 + 投币 + 收藏 + 评论 + 分享 + 弹幕）÷ 播放量 × 100%`。

## 🧩 兼容与适配

| 页面 / 扩展 | 卡片 | 状态 |
| --- | --- | --- |
| 首页推荐 | `.bili-video-card` | 支持 |
| 搜索结果 | `.bili-video-card`（含 `.col_*` 栅格） | 支持 |
| 热门 | `.video-card`（`.video-card__content`） | 支持 |
| 视频页右侧相关推荐 | `.video-page-card-small` | 支持（过长时悬停自动滚动显示完整内容） |
| UP 主空间投稿 | `.bili-video-card` + `.bili-cover-card` | 支持 |
| BewlyBewly 首页 / 搜索等 | shadow DOM 内的 `.video-card` | 支持（自动进入 `#bewly` 的 shadow DOM） |
| BewlyBewly 切换回「BiliBili 原版首页」 | iframe 内的原版首页 | 支持 |

- 适用站点：`www.bilibili.com`、`search.bilibili.com`、`space.bilibili.com`
- 角标挂在卡片根节点并按封面位置定位，鼠标悬停在角标上不会触发封面预览
- 封面自带底部统计时（如部分 UP 主空间卡片）角标自动移到顶部，避免重叠

## 📝 更新日志

### v1.0.0

- 角标改挂在卡片根节点并按封面位置定位：鼠标悬停在角标上不再触发封面悬停（视频播放预览、稍后再看浮标等封面动作）
- 窗口尺寸变化时自动重新对齐角标位置
- 默认显示项调整为 点赞、投币、收藏
- 版本号定为 1.0.0
- 已发布至 Greasy Fork：[612758](https://greasyfork.org/zh-CN/scripts/612758)

### v0.5.1

- 角标位置改为单选框下拉（左上 / 右上 / 左下 / 右下）
- 新增「显示页面」多选开关（首页、搜索、热门、视频页推荐、UP 主空间）
- 新增 BewlyBewly 适配独立开关
- 显示项新增评论、分享、互动率，移除时长；播放改为「播」
- 角标过长时限制宽度，悬停自动滚动到最右端
- 设置窗口新增「已累计读取 XX 次视频数据」计数与「刷新该页面数据 / 清除缓存 / 恢复默认配置」按钮

### v0.4.0

- 设置窗口精简为「启用脚本」与「位置与适配」说明
- 角标位置统一为左上角；修复热门页角标掉到封面下方的问题
- 默认显示项改为点赞、投币、收藏
- 去掉 `@noframes`，兼容 BewlyBewly 的「BiliBili 原版首页」iframe

### v0.3.0

- 兼容 BewlyBewly：自动进入 `#bewly` 的 shadow DOM 扫描卡片、注入样式并监听变化
- 支持 UP 主空间投稿卡片；封面自带底部统计时角标自动移到顶部

### v0.2.0

- 实现封面数据角标、接口增强、失效视频标记与设置窗口
- 适配首页推荐、搜索、热门、视频页相关推荐

### v0.1.0

- 创建项目骨架：标准用户脚本元数据、基础配置、调试入口

## 🔒 隐私与说明

- 脚本仅在本地运行，不采集、不上传任何个人数据
- 请求 B 站公开统计接口时携带浏览器现有登录态，仅用于读取公开数据；请求间隔约 0.4 秒，结果缓存 6 小时
- 触发风控（-352 / -412）时自动暂停 1 分钟再继续
- 配置与缓存保存在脚本管理器存储中（无脚本管理器时回退 `localStorage`）
- 与哔哩哔哩（bilibili）官方无关，仅供个人学习与浏览便利使用
- 本脚本以 [GPL-3.0-or-later](https://github.com/Natsusomekeishi/bilibili-cover-stats/blob/main/LICENSE) 协议开源

## 🔗 相关链接

- [GitHub 仓库](https://github.com/Natsusomekeishi/bilibili-cover-stats)
- [问题反馈](https://github.com/Natsusomekeishi/bilibili-cover-stats/issues)
- [作者 B 站主页](https://space.bilibili.com/23785358)
