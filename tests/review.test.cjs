// PatchPulse Site 0.8.0. Запуск из корня проекта после npm run build.
// node --test "<путь к review.test.cjs>". Нужен Node 22+ (CI использует Node 26 LTS). Дополнительных пакетов нет.
'use strict';
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {readFileSync, existsSync} = require('node:fs');
const {join, resolve} = require('node:path');
const {setTimeout: wait} = require('node:timers/promises');
const audio = readFileSync(join(__dirname, 'sample.mp3'));
const host = '127.0.0.1';
const token = 'local-review-test-only';
const ttsToken = 'local-tts-review-token';
const cases = {ru:'start', en:'normal'};
const hits = {ru:0, en:0};
let lastTtsAuthHeader = null;
let child, fixture, base;
const get = (path,headers={}) => fetch(base + path,{headers,redirect:'manual',signal:AbortSignal.timeout(8000)});
const sample = (key,range,extraHeaders={}) => get('/api/tts-sample?voice='+key,range ? {Range:range,...extraHeaders}:extraHeaders);
const live = (lang,extraHeaders={}) => get('/api/live?locale='+lang,extraHeaders);
function snapshot(lang, cold=false) {
  const now = Math.floor(Date.now()/1000);
  return {
    locale:lang,
    bot:{version:'0.8.0', uptime_secs:cold ? 0 : 90, guilds_count:2, poll_cycles:cold ? 0 : 1,
         poll_errors:0,last_poll_unix:cold ? null : now,riot_platform:'ru',riot_key_ok:true,
         deadlock_checked:!cold,deadlock_rss_ok:false,deadlock_steam_ok:!cold},
    status:{platform:'ru',alerts:[],updated_at_unix:cold ? null : now},
    rotation:null,
    featured_profile_enabled:true,
    featured_profile:cold ? null : {
      game_name:'TestPlayer',tag_line:'EUW',region:'EUW1',accent_color:'#0ac8b9',
      summoner_level:120,profile_icon_url:null,splash_url:null,solo_rank:null,flex_rank:null,
      total_mastery_score:450,challenges:null,recent_form:null,recent_matches:[],top_champions:[],
      dpm_url:'https://dpm.lol/TestPlayer-EUW',
      log_url:'https://www.leagueofgraphs.com/summoner/euw/TestPlayer-EUW',
      fetched_at_unix:now
    },
    clash:[],changelog:[],
    news:{lol:[],cs2:[],deadlock:[],dota2:[],overwatch2:[],valorant:[]}
  };
}
async function upstream(req,res) {
  const url = new URL(req.url,'http://localhost');
  if(url.pathname==='/tts') {
    lastTtsAuthHeader = req.headers['x-internal-token'] ?? null;
    if(lastTtsAuthHeader !== ttsToken) {
      res.writeHead(401,{'Content-Type':'application/json'});
      return res.end('{"error":"unauthorized"}');
    }
    let buf='';
    for await (const part of req) buf+=part;
    const {voice} = JSON.parse(buf);
    if(voice==='ru-RU-SvetlanaNeural'){
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({message:'test '.repeat(70)}));
    }
    if(voice==='en-US-ChristopherNeural'){
      res.writeHead(200,{'Content-Type':'audio/mpeg'});
      return res.end(Buffer.alloc(512, 0x41));
    }
    res.writeHead(200,{'Content-Type':'audio/mpeg'});
    return res.end(audio);
  }
  if(url.pathname!=='/api/v1/public/overview'||req.headers['x-internal-token']!==token){
    res.writeHead(401);return res.end('{}');
  }
  const lang=url.searchParams.get('locale');
  hits[lang]++;
  const mode=cases[lang];
  if(mode==='offline'){res.writeHead(503);return res.end('{}')}
  const record = mode==='bad' ? {bot:{}} : snapshot(lang,mode==='start');
  if(mode==='big') record.extra='Ф'.repeat(180000);
  res.setHeader('Content-Type','application/json');
  // Передаём тело фрагментами без Content-Length.
  res.write(JSON.stringify(record));res.end();
}
async function localServer(handler) {
  const server=http.createServer(handler);
  server.listen(0,host);
  await once(server,'listening');
  return server;
}
before(async()=>{
  const entry=resolve('.next/standalone/server.js');
  assert.ok(existsSync(entry),'Нужна готовая сборка .next/standalone/server.js в текущем каталоге');
  fixture=await localServer(upstream);
  const api='http://'+host+':'+fixture.address().port;
  const reserve=await localServer((_q,r)=>r.end());
  const port=String(reserve.address().port);
  base='http://'+host+':'+port;
  await new Promise(done=>reserve.close(done));
  child=spawn(process.execPath,[entry],{windowsHide:true,stdio:['ignore','ignore','inherit'],
    env:{...process.env,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',HOSTNAME:host,PORT:port,
         BOT_API_URL:api,BOT_API_TOKEN:token,BOT_CACHE_TTL_SECS:'5',
         TTS_DAEMON_URL:api+'/tts',TTS_DAEMON_TOKEN:ttsToken}});
  for(let i=0;i<100;i++) {
    if(child.exitCode!==null) throw new Error('Сервер завершился при запуске');
    try {
      const probe=await get('/api/health');
      if (probe.status===200) return;
    }catch{}
    await wait(100);
  }
  throw new Error('Тестовый сервер не ответил');
});
after(()=>{
  if(child && child.exitCode===null) child.kill();
  fixture?.close();
  fixture?.closeAllConnections();
});

// Один процесс на набор. Порядок тестов нужен для проверки кэша между запросами.
test('/api/health отвечает 200 OK без кэширования',async()=>{
  const r=await get('/api/health');
  assert.equal(r.status,200);
  assert.match(r.headers.get('cache-control')||'',/no-store/);
  assert.deepEqual(await r.json(),{status:'ok'});
});
test('CSP выдаёт уникальный per-request nonce без unsafe-inline в script-src и security headers',async()=>{
  const r1=await get('/');
  const r2=await get('/');
  assert.equal(r1.status,200);
  assert.equal(r2.status,200);
  const csp1=r1.headers.get('content-security-policy')||'';
  const csp2=r2.headers.get('content-security-policy')||'';
  const m1=csp1.match(/script-src[^;]*'nonce-([^']+)'/);
  const m2=csp2.match(/script-src[^;]*'nonce-([^']+)'/);
  assert.ok(m1 && m2,'Ожидался nonce в script-src: '+csp1);
  assert.notEqual(m1[1],m2[1],'Nonce должен отличаться между запросами');
  const scriptSrc=csp1.match(/script-src[^;]*/)?.[0]||'';
  assert.ok(!scriptSrc.includes("'unsafe-inline'"),'script-src не должен содержать unsafe-inline: '+scriptSrc);
  assert.equal(r1.headers.get('x-frame-options'),'DENY');
  assert.match(r1.headers.get('strict-transport-security')||'',/max-age=31536000/);
  const html1=await r1.text();
  assert.ok(html1.includes('data-theme="system"'),'Без cookie темы SSR должен отдавать data-theme="system"');
  assert.ok(html1.includes('nonce="'+m1[1]+'"'),'CSP nonce из заголовка должен присутствовать в SSR HTML');
});
test('Неверный голос отклоняется без обращения к демону',async()=>{
  assert.equal((await sample('invalid')).status,400);
});
test('Запрос первых двух байтов MP3 с авторизацией демона',async()=>{
  const r=await sample('en-female','bytes=0-1');
  assert.equal(r.status,206);
  assert.equal(lastTtsAuthHeader,ttsToken);
  assert.equal(r.headers.get('content-range'),'bytes 0-1/'+audio.length);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),audio.subarray(0,2));
});
test('TTS возвращает именно последние 10 байтов',async()=>{
  const r=await sample('en-female','bytes=-10');
  assert.equal(r.status,206);
  assert.equal(r.headers.get('content-range'),'bytes '+(audio.length-10)+'-'+(audio.length-1)+'/'+audio.length);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),audio.subarray(-10));
});
test('Неудовлетворимый Range на /api/tts-sample возвращает 416',async()=>{
  const r=await sample('en-female','bytes=9999999-99999999');
  assert.equal(r.status,416);
  assert.equal(r.headers.get('content-range'),'bytes */'+audio.length);
});
test('Ответ JSON от демона не должен становиться доступным как MP3',async()=>{
  const r=await sample('ru-female');
  assert.ok(!r.ok,'Вместо ошибки получен HTTP '+r.status+' с Content-Type '+r.headers.get('content-type'));
});
test('Битые байты без MP3-сигнатуры отклоняются с 503',async()=>{
  const r=await sample('en-male');
  assert.equal(r.status,503);
});
test('Первый опрос ещё не произошёл. Сайт не должен подтверждать доступность обоих источников',async()=>{
  const r=await get('/',{Cookie:'pp-locale=ru'});
  assert.equal(r.status,200);
  const html=await r.text();
  const summary=html.match(/class="opening-note">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(summary,'Не удалось найти .opening-note для проверки');
  assert.doesNotMatch(summary,/Riot &(?:amp;)? Steam: OK/);
});
test('Заголовок языка уступает явно сохранённой локали. Тестовый токен не попал в HTML',async()=>{
  const r=await get('/',{Cookie:'pp-locale=ru; pp-theme-mode=light','Accept-Language':'en'});
  const html=await r.text();
  assert.equal(r.status,200);
  assert.ok(html.includes('lang="ru"') && html.includes('data-theme="light"'));
  assert.ok(!html.includes(token));
  assert.ok(!html.includes(ttsToken));
});
test('Публичный кэш должен различать варианты /api/live без явного locale',async()=>{
  const r=await get('/api/live',{'Accept-Language':'en'});
  const cc=r.headers.get('cache-control')||'';
  const vary=(r.headers.get('vary')||'').toLowerCase().split(/,\s*/);
  assert.ok(/no-store|private|no-cache/.test(cc) || vary.includes('*') ||
    (vary.includes('cookie') && vary.includes('accept-language')) ||
    (r.status>=300 && r.status<400), 'Cache-Control = '+cc+' | Vary = '+vary.join(', '));
});
test('Повторный запрос не требует второго обращения к работающему боту до истечения TTL',async()=>{
  const firstResp=await live('en');
  assert.match(firstResp.headers.get('cache-control')||'',/public/);
  const first=await firstResp.json();
  const count=hits.en;
  const second=await (await live('en')).json();
  assert.equal(first.source,'live');
  assert.equal(first.featured_profile?.game_name,'TestPlayer');
  assert.equal(first.fetched_at_unix,second.fetched_at_unix);
  assert.equal(hits.en,count);
});
async function refresh(lang,mode) {
  // Читаем старую запись для запуска SWR и ждём, пока тестовый бот ответит.
  cases[lang]=mode;
  const first=hits[lang];
  await (await live(lang)).text();
  for(let i=0;hits[lang]===first && i<50;i++) await wait(30);
  assert.ok(hits[lang]>first,'Обновление для '+lang+' не было запрошено');
  await wait(300);
  const r=await live(lang);
  return {
    cc: r.headers.get('cache-control') || '',
    body: r.ok ? await r.json() : {source:'offline'},
  };
}
test('После ошибки обновления кэша статус перестаёт быть безусловно live и не кэшируется публично',async()=>{
  await (await live('ru')).json();
  await wait(5300);
  const {cc, body: result}=await refresh('en','offline');
  assert.ok(result.source!=='live'||result.stale===true,'После 503 сохранена метка live без признака stale');
  assert.match(cc,/private.*no-store|no-store/,'Stale/fallback не должен кэшироваться публично: '+cc);
});
test('Ограничение 256 КиБ применяется к UTF-8 без Content-Length',async()=>{
  const {body: r}=await refresh('ru','big');
  assert.ok(r.source!=='live'||r.stale===true,'Приняты >360000 байт вместо 262144');
});
test('Пустой объект bot не считается полноценным снимком',async()=>{
  await wait(5300);
  const {body: r}=await refresh('en','bad');
  assert.ok(r.source!=='live'||r.stale===true,'Неполный ответ вытеснил корректные данные');
});
test('Rate-limit на /api/live возвращает 429 с Retry-After (изолированный X-Real-IP)',async()=>{
  const ipHeaders={'X-Real-IP':'198.51.100.77'};
  let lastStatus=200;
  let retryAfter=null;
  for(let i=0;i<25;i++) {
    const r=await live('en',ipHeaders);
    lastStatus=r.status;
    if(r.status===429) {
      retryAfter=r.headers.get('retry-after');
      break;
    }
  }
  assert.equal(lastStatus,429);
  assert.ok(Number(retryAfter)>=1,'Ожидался заголовок Retry-After >= 1');
});
