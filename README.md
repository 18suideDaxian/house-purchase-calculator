# 🏠 购房金额自动测算系统

> 一款专业的购房金融计算器，帮助用户精准计算购房总成本、贷款方案和税费明细。

![House Calculator Screenshot](https://via.placeholder.com/800x400?text=House+Calculator+UI)

## ✨ 特性亮点

- **智能贷款计算**：支持等额本息、等额本金、组合贷款等多种还款方式
- **精准税费计算**：覆盖全国主要城市政策，实时计算契税、增值税、个人所得税
- **全面费用分析**：中介费、评估费、公证费、保险费等一网打尽
- **可视化报告**：图表展示各项费用占比，还款计划表清晰明了
- **多端支持**：Web界面、API接口、移动端适配
- **数据安全**：本地部署，数据完全可控

## 📋 系统架构

```
┌─────────────────┐    ┌──────────────────┐    ┌────────────────────┐
│   前端界面      │    │     API服务       │    │     数据存储         │
│  React + AntD   │───▶│ Node.js + Express │───▶│ PostgreSQL + Redis │
└────────┬────────┘    └────────┬─────────┘    └────────────────────┘
         │                        │
         │                        │
         └────────────────────────┘
              Docker容器化部署
```

## 🚀 快速开始

### 方法一：Docker一键部署（推荐）

```bash
# 1. 克隆项目
git clone https://github.com/18suideDaxian/house-purchase-calculator.git
cd house-purchase-calculator

# 2. 启动服务
./quick-start.sh
```

### 方法二：手动部署

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量
cp .env.example .env

# 3. 启动服务
npm run dev
```

## 🌐 访问地址

| 服务 | 地址 | 默认账号 |
|------|------|----------|
| **前端界面** | http://localhost | - |
| **API文档** | http://localhost:3000/api/docs | - |
| **数据库管理** | http://localhost:5050 | admin@example.com / Test123! |
| **健康检查** | http://localhost:3000/api/health | - |

## 🛠️ 技术栈

- **前端**: React 18 + TypeScript + Ant Design + Chart.js
- **后端**: Node.js 18 + Express + TypeScript
- **数据库**: PostgreSQL 15 + Redis 7
- **部署**: Docker + Docker Compose + Nginx
- **监控**: Prometheus + Grafana（可选）

## 📊 核心功能

### 💰 贷款计算
- ✅ 等额本息计算
- ✅ 等额本金计算
- ✅ 组合贷款计算（商业+公积金）
- ✅ 提前还款模拟
- ✅ 还款计划表生成

### 📑 税费计算
- ✅ 契税计算（首套房/二套房/三套房）
- ✅ 增值税计算（满二/未满二）
- ✅ 个人所得税计算（满五唯一/差额征收）
- ✅ 印花税计算
- ✅ 土地增值税计算

### 📈 费用分析
- ✅ 中介费计算
- ✅ 评估费计算
- ✅ 公证费计算
- ✅ 贷款服务费
- ✅ 保险费计算

### 📄 报告生成
- ✅ PDF报告导出
- ✅ Excel表格导出
- ✅ HTML报告生成
- ✅ 分享链接生成
- ✅ 打印优化

## 📁 目录结构

```
house-purchase-calculator/
├── docker-compose.yml          # Docker部署配置
├── quick-start.sh             # 一键启动脚本
├── README.md                  # 项目说明
├── .env.example               # 环境变量示例
├── package.json               # 项目配置
├── src/
│   ├── server/                # 后端代码
│   │   ├── index.ts           # 主入口
│   │   ├── routes/            # API路由
│   │   ├── services/          # 业务逻辑
│   │   └── models/            # 数据模型
│   └── client/                # 前端代码
│       ├── public/            # 静态资源
│       └── src/               # React源码
├── scripts/                   # 部署脚本
├── logs/                      # 日志目录
└── uploads/                   # 文件上传目录
```

## 🤝 贡献指南

欢迎贡献！请遵循以下步骤：

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/your-feature`)
3. 提交更改 (`git commit -m 'Add some feature'`)
4. 推送到分支 (`git push origin feature/your-feature`)
5. 创建 Pull Request

## 📜 许可证

MIT License

Copyright (c) 2026 Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 📧 联系我们

如有任何问题，请联系：admin@example.com

---
*Powered by OpenClaw & Xdclaw*