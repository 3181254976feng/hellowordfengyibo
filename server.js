/**
 * 我的第一个 AI 开发的网站 —— Node.js 零依赖版本
 * 启动方式: node server.js
 * 访问地址: http://localhost:3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

// 静态资源类型映射
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/**
 * 把服务器时间格式化成 "2026-11-05 15:43:21"
 */
function formatServerTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

/**
 * 读取 public/index.html，并把占位符替换成真实的服务器时间
 */
function renderIndex() {
  const filePath = path.join(PUBLIC_DIR, 'index.html');
  const template = fs.readFileSync(filePath, 'utf8');
  return template.replace(/__SERVER_TIME__/g, formatServerTime());
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  // 接口：返回当前服务器时间，前端每秒轮询一次，保证显示的永远是服务器时间
  if (urlPath === '/api/time') {
    const body = JSON.stringify({
      time: formatServerTime(),
      timestamp: Date.now(),
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
    return;
  }

  // 首页：直接渲染带服务器时间的 HTML
  if (urlPath === '/' || urlPath === '/index.html') {
    try {
      const html = renderIndex();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES['.html'],
        'Cache-Control': 'no-store',
      });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('页面渲染失败：' + err.message);
    }
    return;
  }

  // 其他静态资源（style.css / main.js 等）
  const safePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.readFile(safePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log('=========================================');
  console.log('  服务启动成功！');
  console.log(`  本机访问: http://localhost:${PORT}`);
  console.log(`  局域网访问: http://<你的IP>:${PORT}`);
  console.log(`  启动时间: ${formatServerTime()}`);
  console.log('  按 Ctrl + C 停止服务');
  console.log('=========================================');
});
