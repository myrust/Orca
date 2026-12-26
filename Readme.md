<div align="center">
  <img src="web/public/logo-site.png" alt="Orca Logo" width="88" />
  <h1>Orca</h1>
  <p>AI-Native 智能运维管理工作台</p>
  <p>
    <a href="LICENSE.txt"><img src="https://img.shields.io/badge/license-MIT-00e5c8.svg?style=flat" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/based%20on-BK--Lite-091929.svg?style=flat" alt="Based on BK-Lite" />
  </p>
</div>

---

## 简介

**Orca** 是基于 [TencentBlueKing/bk-lite](https://github.com/TencentBlueKing/bk-lite) 二次开发的轻量级智能运维管理平台，统一覆盖 **CMDB 资产、监控、日志、告警、作业管理、运营分析、自动化编排与 AI 运维助手（OpsPilot）** 等能力。

## 相对上游的主要定制

- **品牌与视觉**：全面切换为 **Orca** 品牌名、透明底虎鲸 Logo 与门户默认配置（`portal_name` / 水印 / 欢迎语）。
- **深浅双主题**：
  - 浅色 **Mint**：薄荷磨砂底色（`#DCE7E5` / `#F7FAF9`）+ 炭黑主按钮（`#262930`）+ 青绿激活色（`#0F766E`）。
  - 深色 **Orca**：深海暗蓝（`#020B14` / `#091929`）+ 生物青光强调色（`#00E5C8`）。
- **图标色系**：将 `web/public/iconfont.js` 中硬编码的蓝色统一重映射为 Orca 青绿系（`#0D9488` / `#5EEAD4` / `#0F4C5C`）。
- **双风格登录页**：默认深色主题，支持右上角一键在「上下双屏 Hero」和「左右分栏」两种布局间切换；语言切换精简为单图标按钮。
- **字体方案**：标题 `Outfit` + 正文系统无衬线（`SF Pro` / `Segoe UI` + 中文回退）+ 代码 `IBM Plex Mono`。

## 快速开始

完整命令与故障排查见 [DEVELOP.md](DEVELOP.md)。

### 1. 后端（`server/`，Django + Uvicorn）

```bash
cd server
uv sync --all-groups --extra dev --extra cmdb --extra opspilot
# 配置 server/.env（Postgres / Redis / NATS / MinIO / FalkorDB 等）
uv run python manage.py migrate
uv run python manage.py initialize_buckets
uv run python manage.py batch_init --continue-on-error
uv run uvicorn asgi:application --host 127.0.0.1 --port 8011 --workers 1
```

> 本地开发若需要后端热重载，建议先安装 `watchfiles` 再启用 `--reload`，避免 `StatReload` 轮询占用高 CPU。

### 2. 前端（`web/`，Next.js + Turbopack）

```bash
cd web
cp .env.example .env.local   # 设置 NEXTAUTH_URL / NEXTAUTH_SECRET / NEXTAPI_URL
pnpm install
pnpm dev                     # http://localhost:3000
```

> 注：Next.js 16.4.6 在 `pnpm-workspace.yaml` 包含 `src/app/*` 时，首次启动若卡在 Watchpack 初始扫描，等待 30 秒后执行一次 `touch web/src/app/page.tsx` 即可解锁。

## 分支约定

- `master`：保留用于跟踪上游 `TencentBlueKing/bk-lite` 更新。
- `orca`：Orca 二开主分支（当前仓库默认开发分支）。

## 致谢与协议

本项目基于 [TencentBlueKing/bk-lite](https://github.com/TencentBlueKing/bk-lite) 开发，遵循 [MIT 协议](LICENSE.txt) 开源。
