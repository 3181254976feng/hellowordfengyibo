/**
 * 前端脚本：持续从服务端拉取时间，保证页面上显示的是“服务器时间”
 * 而不是访问者电脑的本地时间。
 */

(function () {
  const timeEl = document.getElementById('server-time');
  const statusEl = document.getElementById('sync-status');

  // 服务器时间 与 浏览器本地时间 的偏差（毫秒）
  let offset = 0;
  let synced = false;

  // 与 server.js 中 formatServerTime 保持一致的格式化方式
  function format(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return (
      date.getFullYear() +
      '-' + pad(date.getMonth() + 1) +
      '-' + pad(date.getDate()) +
      ' ' + pad(date.getHours()) +
      ':' + pad(date.getMinutes()) +
      ':' + pad(date.getSeconds())
    );
  }

  function render() {
    if (!synced) return;
    timeEl.textContent = format(new Date(Date.now() + offset));
  }

  async function sync() {
    try {
      const res = await fetch('/api/time', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      // offset = 服务器时间戳 - 当前本地时间戳
      offset = data.timestamp - Date.now();
      synced = true;
      timeEl.textContent = data.time;
      statusEl.textContent = '已与服务端同步 · 每秒刷新';
    } catch (err) {
      statusEl.textContent = '与服务端连接中断，正在重试…';
    }
  }

  // 首次同步 + 每 1 秒校准一次
  sync();
  setInterval(sync, 1000);

  // 两次同步之间，用偏差值在本地“走秒”，避免数字跳动、停顿
  setInterval(render, 200);
})();
