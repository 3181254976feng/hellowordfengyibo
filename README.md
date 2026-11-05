# Hello World！我是【fengyibo】，我的第一个 AI 开发的网站

一个基于 **Node.js 原生 http 模块**（零第三方依赖）搭建的小网站：
访问首页即可看到问候语，并实时显示**服务器时间**（每秒与后端同步，不受访问者电脑时间影响）。

## 项目文件结构

```
helloworld-node/
├── package.json          # 项目信息与启动脚本
├── server.js             # Node.js 服务端（路由 + 静态资源 + 时间接口）
├── README.md             # 说明文档
└── public/               # 静态资源目录
    ├── index.html        # 页面模板（含 __SERVER_TIME__ 占位符）
    ├── style.css         # 页面样式
    └── main.js           # 前端脚本（每秒拉取服务器时间）
```

## 运行步骤

### 1. 检查 Node.js 版本（需 14 以上，建议 18+）

```bash
node -v
```

### 2. 进入项目目录

```bash
cd helloworld-node
```

### 3. 启动服务（无需 npm install，本项目零依赖）

```bash
node server.js
# 或者
npm start
```

终端出现以下内容即启动成功：

```
=========================================
  服务启动成功！
  本机访问: http://localhost:3000
  局域网访问: http://<你的IP>:3000
  启动时间: 2026-11-05 15:44:24
  按 Ctrl + C 停止服务
=========================================
```

### 4. 浏览器访问

```
http://localhost:3000
```

### 5. 停止服务

在终端按 `Ctrl + C`。

## 可选：换端口启动

```bash
PORT=8080 node server.js
# Windows PowerShell：$env:PORT=8080; node server.js
```

然后访问 `http://localhost:8080`。

## 接口说明

| 路由 | 说明 |
| --- | --- |
| `GET /` | 首页，服务端把 `__SERVER_TIME__` 替换为真实服务器时间后返回 |
| `GET /api/time` | 返回 JSON：`{"time":"2026-11-05 15:44:26","timestamp":1793864666196}` |
| `GET /style.css`、`/main.js` | 静态资源 |

## 时间显示原理

1. 服务端渲染 `index.html` 时，把 `__SERVER_TIME__` 替换成服务器当前时间，页面一打开就有值；
2. 前端 `main.js` 每秒请求一次 `/api/time`，计算「服务器时间 - 本地时间」的偏差 `offset`，再用偏差在本地走秒；
3. 因此即使访问者电脑时间不准，页面显示的仍然是服务器时间。
