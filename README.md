# B站封面外显数据增强（Tampermonkey）

> 在 B 站视频封面与列表卡片上直接外显播放量、弹幕数、时长等数据，不用点进视频也能快速判断内容。
> 作者：**羊阿闹** · GitHub：<https://github.com/Natsusomekeishi> · B 站：<https://space.bilibili.com/23785358>

> 🚧 **当前状态：v0.1.0 项目骨架。** 脚本元数据、配置结构与调试入口已就位，具体的封面数据采集与渲染逻辑仍在开发中。

## 项目信息

| 项目 | 内容 |
| --- | --- |
| 脚本名称 | B站封面外显数据增强 |
| 当前版本 | v0.1.0（骨架） |
| 作者 | 羊阿闹 |
| GitHub 仓库 | <https://github.com/Natsusomekeishi/bilibili-cover-stats> |
| B 站主页 | <https://space.bilibili.com/23785358> |
| 适用站点 | `www.bilibili.com`、`search.bilibili.com`、`space.bilibili.com` |
| 开源协议 | [GPL-3.0-or-later](./LICENSE) |

---

## 功能规划

- [ ] 首页推荐、搜索页、热门、排行榜、UP 主空间等列表卡片外显播放量
- [ ] 外显弹幕数、点赞数、视频时长
- [ ] 角标位置（左上 / 右上 / 左下 / 右下）、透明度、显示项可配置
- [ ] 与 B 站原生卡片样式保持协调，不遮挡封面主体
- [ ] 适配 SPA 路由切换与列表异步加载，自动补扫
- [ ] 提供控制台调试入口 `BiliCoverStats`

## 安装

> 当前为骨架版本，安装后仅输出调试信息，不会修改页面内容。

1. 安装任意用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。
2. 点击 [安装脚本](https://raw.githubusercontent.com/Natsusomekeishi/bilibili-cover-stats/main/bilibili-cover-stats.user.js)，在脚本管理器弹窗中点击「安装」。
3. 打开 <https://www.bilibili.com/>，脚本自动运行。

脚本已配置 `@updateURL` / `@downloadURL`，后续版本发布后会在脚本管理器检查更新时自动获取。

## 开发说明

- 脚本入口：`bilibili-cover-stats.user.js`
- 配置项位于脚本顶部的 `CONFIG` 对象
- 调试：浏览器控制台执行 `BiliCoverStats`、`BiliCoverStats.scan()`
- 目前 `scan()` 与 `startObserver()` 为占位实现，待填充具体逻辑

## 文件

- `bilibili-cover-stats.user.js` —— 用户脚本本体（骨架）
- `README.md` —— 项目说明
- `LICENSE` —— GPL-3.0 开源协议全文

## 更新日志

### v0.1.0

- 创建项目骨架：标准用户脚本元数据、基础配置、调试入口
- 脚本头像（`@icon`）使用 B 站官方 Logo
- 明确功能规划，待实现封面数据采集与渲染

## 免责声明

- 与哔哩哔哩（bilibili）官方无关，仅供个人学习与浏览便利使用
- 本仓库代码以 [GPL-3.0-or-later](./LICENSE) 协议开源