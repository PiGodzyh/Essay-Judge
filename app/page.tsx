'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Target = {
  name: string;
  url: string;
  note?: string;
};

type Status = 'pending' | 'ok' | 'fail';

type Result = {
  status: Status;
  ms?: number;
  error?: string;
};

const BASE_TARGETS: Target[] = [
  { name: '百度', url: 'https://www.baidu.com', note: '国内网络基线' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Supabase 官网', url: 'https://supabase.com' },
  { name: 'Supabase API', url: 'https://api.supabase.com' },
];

const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

const TARGETS: Target[] = PROJECT_URL
  ? [
      ...BASE_TARGETS,
      { name: '你的 Supabase 项目', url: PROJECT_URL, note: '来自 NEXT_PUBLIC_SUPABASE_URL' },
    ]
  : BASE_TARGETS;

async function probe(url: string, timeoutMs = 8000): Promise<Result> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  try {
    // no-cors 只能确认“请求能发出去且有响应”，读不到状态码；
    // 对“域名是否可达”这个测试目的已经足够。
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
    return { status: 'ok', ms: Math.round(performance.now() - started) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      status: 'fail',
      ms: Math.round(performance.now() - started),
      error: controller.signal.aborted ? '超时（8 秒）' : message === 'Failed to fetch' ? '无法连接' : message,
    };
  } finally {
    clearTimeout(timer);
  }
}

export default function Home() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [running, setRunning] = useState(false);
  const runIdRef = useRef(0);

  const runAll = useCallback(async () => {
    const runId = ++runIdRef.current;
    setRunning(true);
    setResults(Object.fromEntries(TARGETS.map((t) => [t.url, { status: 'pending' } as Result])));

    await Promise.all(
      TARGETS.map(async (target) => {
        const result = await probe(target.url);
        if (runId !== runIdRef.current) return;
        setResults((prev) => ({ ...prev, [target.url]: result }));
      }),
    );

    if (runId === runIdRef.current) setRunning(false);
  }, []);

  useEffect(() => {
    void runAll();
  }, [runAll]);

  const finished = TARGETS.filter((t) => results[t.url]?.status !== 'pending');
  const reachable = finished.filter((t) => results[t.url]?.status === 'ok').length;

  return (
    <main className="page">
      <div className="card">
        <header className="head">
          <div>
            <h1>网络连通性测试</h1>
            <p className="sub">
              用你当前所在的网络测试能否访问 Supabase 相关域名。国内网络下重点看最后两项。
            </p>
          </div>
          <button className="btn" onClick={runAll} disabled={running}>
            {running ? '测试中…' : '重新测试'}
          </button>
        </header>

        <ul className="list">
          {TARGETS.map((target) => {
            const result = results[target.url] ?? { status: 'pending' as Status };
            return (
              <li key={target.url} className={`row row--${result.status}`}>
                <span className="dot" aria-hidden />
                <div className="meta">
                  <span className="name">{target.name}</span>
                  <span className="url">{target.url}</span>
                  {target.note ? <span className="note">{target.note}</span> : null}
                </div>
                <span className="stat">
                  {result.status === 'pending'
                    ? '检测中'
                    : result.status === 'ok'
                      ? `可达 ${result.ms} ms`
                      : `不可达 · ${result.error}`}
                </span>
              </li>
            );
          })}
        </ul>

        <footer className="foot">
          {finished.length < TARGETS.length
            ? `已完成 ${finished.length}/${TARGETS.length}`
            : `完成：${reachable}/${TARGETS.length} 个目标可达`}
          {PROJECT_URL ? null : (
            <span className="hint">
              在 <code>.env.local</code> 里设置 <code>NEXT_PUBLIC_SUPABASE_URL</code> 可直接测试你的项目地址。
            </span>
          )}
        </footer>
      </div>
    </main>
  );
}
