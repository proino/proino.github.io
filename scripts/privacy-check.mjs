// 构建后检查：网站上不能出现真名、旧账号名、本机路径。
// 用法：npm run build（会自动跑）；加 --ready 再检查有没有【待补】没写完。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('../dist/', import.meta.url).pathname;
// 真名相关的词用编码存，免得这份脚本本身也带着它们。
const BANNED = ['6auY5piV', 'WGluIEdhbw==', 'Z2FveGlu', 'eGdhbzAwNjg=', 'R2FvIFhpbg=='].map((b) =>
  Buffer.from(b, 'base64').toString('utf8'),
);
const PATTERNS = [
  ...BANNED.map((w) => ({ name: '真名或旧账号', re: new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') })),
  { name: '本机路径', re: /\/Users\/[A-Za-z0-9._-]+/ },
  { name: '手机号', re: /(?<!\d)1[3-9]\d{9}(?!\d)/ },
  // Undersong 的服务器地址不能上网站（需求 §2.1）；只查网页和订阅，脚本里的版本号会误报
  { name: 'IP 地址', re: /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/, only: ['.html', '.xml', '.txt'] },
];
const ready = process.argv.includes('--ready');
if (ready) PATTERNS.push({ name: '没写完的【待补】', re: /【[^】]*】/ });

const TEXT = new Set(['.html', '.xml', '.txt', '.js', '.css', '.json', '.svg', '.webmanifest']);
const problems = [];
function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const buf = readFileSync(p);
      // 文本文件按 UTF-8 查；图片也按字节查一遍元数据里的字符串
      const s = TEXT.has(extname(p)) ? buf.toString('utf8') : buf.toString('latin1');
      for (const { name, re, only } of PATTERNS) {
        if (!TEXT.has(extname(p)) && name.startsWith('没写完')) continue;
        if (only && !only.includes(extname(p))) continue;
        const m = s.match(re);
        if (m) problems.push(`${p.slice(ROOT.length)}：${name}「${m[0]}」`);
      }
    }
  }
}
walk(ROOT);
if (problems.length) {
  console.error(`隐私检查没通过（${problems.length} 处）：\n` + problems.map((x) => '  ' + x).join('\n'));
  process.exit(1);
}
console.log(ready ? '隐私检查通过，也没有【待补】。' : '隐私检查通过。');
