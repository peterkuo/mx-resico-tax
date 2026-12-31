import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const CalculatorKit = createRequire(import.meta.url)('../calc-kit.js');
const CalculatorDescriptor = createRequire(import.meta.url)('../calc-descriptor.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class MX-only es + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'es']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['es-MX', 'en-US']), 'es');
  assert.equal(detectLanguage(['es-419', 'en']), 'es');
  assert.equal(detectLanguage(['en-GB', 'es']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'es']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'es']), 'en');
  assert.equal(detectLanguage([], 'es-MX'), 'es');
});

test('LAW_META, reviewDue Date.UTC check, and RESICO vs PFAE 2025/2026 calculation accuracy', () => {
  assert.equal(calc.LAW_META.region, 'MX');
  assert.ok(calc.LAW_META.taxYear && calc.LAW_META.effectiveFrom && calc.LAW_META.reviewDue);
  assert.ok(calc.LAW_META.authority.includes('SAT') && calc.LAW_META.officialUrl.startsWith('https://'));
  assert.equal(calc.isLawReviewDue(new Date(Date.UTC(2026, 11, 28))), false);
  assert.equal(calc.isLawReviewDue(new Date(Date.UTC(2027, 0, 1))), true);

  // RESICO monthly brackets (centavos)
  const r25k = calc.calculateResico(2_500_000, 'monthly', 0);
  assert.equal(r25k.eligible, true);
  assert.equal(r25k.rateBp, 100);
  assert.equal(r25k.isrCentavos, 25_000);

  const r50k = calc.calculateResico(5_000_000, 'monthly', 0);
  assert.equal(r50k.rateBp, 110);
  assert.equal(r50k.isrCentavos, 55_000);

  const r60k = calc.calculateResico(6_000_000, 'monthly', 0);
  assert.equal(r60k.rateBp, 150);
  assert.equal(r60k.isrCentavos, 90_000);

  const r150k = calc.calculateResico(15_000_000, 'monthly', 0);
  assert.equal(r150k.rateBp, 200);
  assert.equal(r150k.isrCentavos, 300_000);

  const r250k = calc.calculateResico(25_000_000, 'monthly', 0);
  assert.equal(r250k.rateBp, 250);
  assert.equal(r250k.isrCentavos, 625_000);

  const rOver = calc.calculateResico(30_000_000, 'monthly', 0);
  assert.equal(rOver.eligible, false);

  // RESICO annual boundary ($3,500,000.00 eligible vs $3,500,000.01 ineligible)
  assert.equal(calc.calculateResico(350_000_000, 'annual', 0).eligible, true);
  assert.equal(calc.calculateResico(350_000_001, 'annual', 0).eligible, false);

  // B2B 1.25% withholding in 1.00% bracket yields credit (negative net payable)
  const r20kB2b = calc.calculateResico(2_000_000, 'monthly', 100);
  assert.equal(r20kB2b.isrCentavos, 20_000);
  assert.equal(r20kB2b.withheldCentavos, 25_000);
  assert.equal(r20kB2b.netPayableCentavos, -5_000);

  // PFAE 2026 & 2025 monthly + annual + centavo conservation
  const p26m = calc.calculatePfae(6_000_000, 1_200_000, '2026', 'monthly', 0, false);
  assert.equal(p26m.taxableCentavos, 4_800_000);
  assert.equal(p26m.marginalRateBp, 2352);
  assert.equal(p26m.isrCentavos + p26m.expenseCentavos + p26m.netAfterExpenseAndTaxCentavos, p26m.grossCentavos);

  const p25a = calc.calculatePfae(72_000_000, 14_400_000, '2025', 'annual', 100, true);
  assert.equal(p25a.taxableCentavos, 57_600_000);
  assert.equal(p25a.withheldCentavos, 7_200_000);
  assert.equal(p25a.isrCentavos + p25a.expenseCentavos + p25a.netAfterExpenseAndTaxCentavos, p25a.grossCentavos);

  // Comparison & break-even crossover verification
  const cmp = calc.evaluateComparison({ year: '2026', period: 'monthly', grossMxn: 60000, expenseMxn: 12000 });
  assert.equal(cmp.winner, 'resico');
  assert.ok(cmp.savingsCentavos > 0);
  const atBe = calc.calculatePfae(6_000_000, cmp.breakEven.expenseCentavos, '2026', 'monthly', 0, false);
  const belowBe = calc.calculatePfae(6_000_000, cmp.breakEven.expenseCentavos - 1, '2026', 'monthly', 0, false);
  assert.ok(atBe.isrCentavos <= cmp.resico.isrCentavos);
  assert.ok(belowBe.isrCentavos > cmp.resico.isrCentavos);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  // Tag-aware HTML attribute check (R136/R147): ignores JS comments, strings, variable names (src) & Blob a.href = url.
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = {dataset:{text:"browserUpdates"}};
    const elements = {update:{}, updateStatus:{dataset:{}}, language:{addEventListener(){}}};
    const document = {documentElement:{lang:'en'}, visibilityState:'visible',
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : q==='dialog' ? {open:dialogOpen} : null};
    const active = {postMessage(message,[port]) {
      assert.equal(message,'check-and-update');
      checks++;
      port.postMessage(10);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    runInNewContext(read('site.js'), {document, navigator, messages, RELEASE:'v009',
      matchLanguage:() => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location:{protocol:'https:', search:'', reload:() => reloads++}});
    assert.equal(hint.dataset.text,'updates');
    assert.equal(hint.textContent,messages.en.updates);
    assert.equal(checks,0);
    await elements.update.onclick();
    assert.equal(checks,1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent,messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'mx-resico-tax');
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/mx-resico-tax/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/mx-resico-tax/');
    assert.equal(u.searchParams.get('t'),'mx-resico-tax');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///mx-resico-tax/index.html','http://localhost/mx-resico-tax/',
    'https://example.org/mx-resico-tax/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page,/src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker,/\.\/history\//);
  assert.doesNotMatch(read('offline.html'),/id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle','pastCurrent','pastHint','openPast','savePast','pastAll',
        'pastLoading','pastEmpty','pastUnavailable']) assert.ok(t[key]?.trim(),key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version,/^v\d{3,}$/);
  for (const {version,date,commit} of rows) {
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!blocked.includes(version),version+' is blocked');
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit,/^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number>0 && number<previous);
    previous = number;
    const file = version+'.html';
    files.push(file);
    const html = read('history/'+file);
    assert.ok(html.includes("const RELEASE = '"+version+"';"));
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:mx-resico-tax:"+version+":' + "),file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(),files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html,version,license),/Content-Security-Policy/);
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>fetch(url)</script></body>'),version,license));
  assert.throws(()=>fixedHTML(html,version,''));
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>localStorage.clear()</script></body>'),version,license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit descriptor, 15 independent Oracles, 1,000+ invariants, retraction, and rollback drill', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const diskDescriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.deepEqual(diskDescriptor, CalculatorDescriptor);
  assert.equal(oracleDoc.appId, 'mx-resico-tax');
  assert.ok(oracleDoc.cases.length >= 15);

  const engine = CalculatorKit.createCalculatorEngine(CalculatorDescriptor);
  for (const oc of oracleDoc.cases) {
    const res = engine.evaluate(oc.input, oc.evaluationDate ? { evaluationDate: oc.evaluationDate } : {});
    assert.equal(res.actionsAllowed, true, `Oracle ${oc.id} retracted: ${res.errorField} ${res.reason}`);
    for (const [k, want] of Object.entries(oc.expected)) {
      const got = res.snapshot.outputs[k];
      assert.deepEqual(typeof got === 'bigint' ? got.toString() : got, typeof want === 'number' ? String(want) : want, `${oc.id}.${k}`);
    }
  }

  // Invalid / negative drafts must retract (MX-RESICO-TAX-P2-001)
  for (const bad of [
    { period: 'monthly', grossMxn: '-500', expenseMxn: '0', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '', expenseMxn: '0', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '60000,50', expenseMxn: '0', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '100000000.01', expenseMxn: '0', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '60000', expenseMxn: '-1', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '60000', expenseMxn: '1.234', b2bSharePct: '0', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '60000', expenseMxn: '0', b2bSharePct: '101', pfaeProfWithhold: false },
    { period: 'monthly', grossMxn: '60000', expenseMxn: '0', b2bSharePct: '12.5', pfaeProfWithhold: false }
  ]) {
    const r = engine.evaluate(bad, { evaluationDate: '2026-01-01' });
    assert.equal(r.actionsAllowed, false, JSON.stringify(bad));
    assert.equal(r.snapshot, null);
  }

  // 1,000+ deterministic property & crossover checks
  let seed = 20270101;
  const next = () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
  let checked = 0;
  for (let i = 0; i < 1024; i++) {
    const year = i % 2 === 0 ? '2026' : '2025';
    const period = (i >> 1) % 2 === 0 ? 'monthly' : 'annual';
    const grossC = next() % (period === 'annual' ? 500_000_000 : 50_000_000);
    const expC = next() % (grossC + 10_000);
    const b2b = next() % 101;
    const pw = (next() & 1) === 1;
    const cmp = calc.evaluateComparison({ year, period, grossCentavos: grossC, expenseCentavos: expC, b2bSharePct: b2b, pfaeProfWithhold: pw });
    assert.equal(cmp.resico.netCashCentavos + expC + cmp.resico.isrCentavos, grossC);
    assert.equal(cmp.pfae.netAfterExpenseAndTaxCentavos + expC + cmp.pfae.isrCentavos, grossC);
    const atBe = calc.calculatePfae(grossC, cmp.breakEven.expenseCentavos, year, period, 0, false);
    assert.ok(atBe.isrCentavos <= cmp.resico.isrCentavos);
    if (cmp.breakEven.expenseCentavos > 0) {
      const belowBe = calc.calculatePfae(grossC, cmp.breakEven.expenseCentavos - 1, year, period, 0, false);
      assert.ok(belowBe.isrCentavos > cmp.resico.isrCentavos);
    }
    checked++;
  }
  assert.ok(checked >= 1000);

  // Storage migration & rollback drill (mx-resico-tax.state -> v2 -> edit -> rollback -> edit v1 -> re-upgrade)
  const mem = new Map();
  const adapter = {
    get: k => (mem.has(k) ? mem.get(k) : null),
    set: (k, v) => { mem.set(k, String(v)); return true; },
    remove: k => { mem.delete(k); return true; }
  };
  const isV2 = s => Boolean(s && s.schemaVersion === 2 && (s.year === '2025' || s.year === '2026') &&
    (s.period === 'monthly' || s.period === 'annual') && Number.isSafeInteger(s.grossCentavos) && s.grossCentavos >= 0);
  const v1Seed = { year: '2026', period: 'monthly', grossCentavos: 6_000_000, expenseCentavos: 1_200_000, b2bSharePct: 0, pfaeProfWithhold: false, tab: 'compare' };
  mem.set('mx-resico-tax.state', JSON.stringify(v1Seed));
  const store = CalculatorKit.createRevisionSafeStorage({
    appId: 'mx-resico-tax',
    legacyKey: 'mx-resico-tax.state',
    v2Key: 'mx-resico-tax.state.v2',
    defaultState: { schemaVersion: 2, ...v1Seed },
    validateV2: isV2,
    transformV1ToV2: v1 => ({ ...v1, schemaVersion: 2 }),
    projectV2ToV1: v2 => ({ lossless: true, v1State: { year: v2.year, period: v2.period, grossCentavos: v2.grossCentavos, expenseCentavos: v2.expenseCentavos, b2bSharePct: v2.b2bSharePct, pfaeProfWithhold: v2.pfaeProfWithhold, tab: v2.tab } }),
    adapter
  });
  const firstLoad = store.load();
  assert.equal(firstLoad.state.grossCentavos, 6_000_000);
  assert.equal(store.save({ schemaVersion: 2, ...v1Seed, grossCentavos: 9_000_000, b2bSharePct: 50 }).saved, true);
  assert.equal(JSON.parse(mem.get('mx-resico-tax.state')).grossCentavos, 9_000_000);
  // Simulate rollback edit on legacy key & re-upgrade
  const rolled = JSON.parse(mem.get('mx-resico-tax.state'));
  rolled.year = '2025';
  rolled.grossCentavos = 12_000_000;
  mem.set('mx-resico-tax.state', JSON.stringify(rolled));
  const reLoad = store.load();
  assert.equal(reLoad.state.year, '2025');
  assert.equal(reLoad.state.grossCentavos, 12_000_000);
  // Corrupt v2 must be preserved untouched
  mem.set('mx-resico-tax.state.v2', '{corrupt');
  assert.equal(store.load().status, 'corrupt-v2-preserved');
  assert.equal(mem.get('mx-resico-tax.state.v2'), '{corrupt');

  // Verify fixedHTML archive wrapping preserves calc-kit localStorage isolation
  const license = read('LICENSE');
  const release = read('version.js').trim().match(/^const RELEASE = '(v\d{3,})';$/)[1];
  const archived = fixedHTML(read('offline.html'), release, license);
  assert.match(archived, /Content-Security-Policy/);
  for (const call of archived.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
    assert.ok(call[1].startsWith("'archive:mx-resico-tax:" + release + ":' + "), call[1]);
  }
});
