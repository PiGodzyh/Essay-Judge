const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Essay-Judge 网络连通性测试</title>
<style>
  :root {
    --bg: #0b0f14; --card: #121821; --line: #23303f; --text: #e8edf3;
    --muted: #8a99a8; --ok: #34d399; --fail: #f87171; --pending: #fbbf24;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
  }
  .page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .card {
    width: 100%; max-width: 720px; background: var(--card); border: 1px solid var(--line);
    border-radius: 14px; padding: 28px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
  }
  .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
  h1 { margin: 0 0 6px; font-size: 22px; font-weight: 600; }
  .sub { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.6; max-width: 480px; }
  .btn {
    flex: none; border: 1px solid var(--line); background: #1a2432; color: var(--text);
    border-radius: 8px; padding: 8px 14px; font-size: 13px; cursor: pointer;
  }
  .btn:hover:not(:disabled) { border-color: #3b4b5f; }
  .btn:disabled { opacity: 0.55; cursor: default; }
  .list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  .row { display: flex; align-items: center; gap: 12px; padding: 14px 4px; border-bottom: 1px solid var(--line); }
  .dot { width: 9px; height: 9px; border-radius: 50%; flex: none; background: var(--pending); }
  .row--ok .dot { background: var(--ok); }
  .row--fail .dot { background: var(--fail); }
  .meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
  .name { font-size: 14px; }
  .url { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .note { font-size: 11px; color: #5b6b7c; }
  .stat { font-size: 12px; color: var(--muted); flex: none; text-align: right; max-width: 45%; }
  .row--ok .stat { color: var(--ok); }
  .row--fail .stat { color: var(--fail); }
  .foot { margin-top: 18px; font-size: 12px; color: var(--muted); }
</style>
</head>
<body>
<main class="page">
  <div class="card">
    <header class="head">
      <div>
        <h1>网络连通性测试</h1>
        <p class="sub">这个页面由 Supabase Edge Function 提供。页面上每一项都是在你当前的网络里发起的请求。</p>
      </div>
      <button id="rerun" class="btn" type="button">重新测试</button>
    </header>
    <ul id="list" class="list"></ul>
    <footer id="foot" class="foot"></footer>
  </div>
</main>
<script>
(function () {
  var targets = [
    { name: '百度', url: 'https://www.baidu.com', note: '国内网络基线' },
    { name: 'GitHub', url: 'https://github.com' },
    { name: 'Supabase 官网', url: 'https://supabase.com' },
    { name: 'Supabase API', url: 'https://api.supabase.com' },
    { name: '本页所在域名', url: location.origin, note: 'Edge Function 网关' }
  ];

  var list = document.getElementById('list');
  var foot = document.getElementById('foot');
  var btn = document.getElementById('rerun');
  var results = {};
  var runId = 0;

  function probe(url) {
    return new Promise(function (resolve) {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 8000);
      var started = performance.now();
      fetch(url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal })
        .then(function () {
          clearTimeout(timer);
          resolve({ status: 'ok', ms: Math.round(performance.now() - started) });
        })
        .catch(function () {
          clearTimeout(timer);
          resolve({
            status: 'fail',
            ms: Math.round(performance.now() - started),
            error: controller.signal.aborted ? '超时（8 秒）' : '无法连接'
          });
        });
    });
  }

  function render() {
    list.innerHTML = '';
    var done = 0;
    var ok = 0;

    targets.forEach(function (target) {
      var result = results[target.url] || { status: 'pending' };
      if (result.status !== 'pending') {
        done += 1;
        if (result.status === 'ok') ok += 1;
      }

      var row = document.createElement('li');
      row.className = 'row row--' + result.status;

      var dot = document.createElement('span');
      dot.className = 'dot';

      var meta = document.createElement('div');
      meta.className = 'meta';

      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = target.name;

      var url = document.createElement('span');
      url.className = 'url';
      url.textContent = target.url;

      meta.appendChild(name);
      meta.appendChild(url);

      if (target.note) {
        var note = document.createElement('span');
        note.className = 'note';
        note.textContent = target.note;
        meta.appendChild(note);
      }

      var stat = document.createElement('span');
      stat.className = 'stat';
      if (result.status === 'pending') {
        stat.textContent = '检测中';
      } else if (result.status === 'ok') {
        stat.textContent = '可达 ' + result.ms + ' ms';
      } else {
        stat.textContent = '不可达 · ' + result.error;
      }

      row.appendChild(dot);
      row.appendChild(meta);
      row.appendChild(stat);
      list.appendChild(row);
    });

    foot.textContent = done < targets.length
      ? '已完成 ' + done + '/' + targets.length
      : '完成：' + ok + '/' + targets.length + ' 个目标可达';
  }

  function run() {
    var current = ++runId;
    results = {};
    targets.forEach(function (t) { results[t.url] = { status: 'pending' }; });
    btn.disabled = true;
    render();

    var pending = targets.map(function (target) {
      return probe(target.url).then(function (result) {
        if (current !== runId) return;
        results[target.url] = result;
        render();
      });
    });

    Promise.all(pending).then(function () {
      if (current === runId) btn.disabled = false;
    });
  }

  btn.addEventListener('click', run);
  run();
})();
</script>
</body>
</html>`;

Deno.serve((req: Request) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
});
