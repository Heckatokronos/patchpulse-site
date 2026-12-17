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
const cases = {ru:'start', en:'normal'};
const hits = {ru:0, en:0};
let child, fixture, base;
const get = (path,headers={}) => fetch(base + path,{headers,redirect:'manual',signal:AbortSignal.timeout(8000)});
const sample = (key,range) => get('/api/tts-sample?voice='+key,range ? {Range:range}:{});
const live = lang => get('/api/live?locale='+lang);
function snapshot(lang, cold=false) {
  const now = Math.floor(Date.now()/1000);
  return {
    locale:lang,
    bot:{version:'0.8.0', uptime_secs:cold ? 0 : 90, guilds_count:2, poll_cycles:cold ? 0 : 1,
         poll_errors:0,last_poll_unix:cold ? null : now,riot_platform:'ru',riot_key_ok:true,
         deadlock_checked:!cold,deadlock_rss_ok:false,deadlock_steam_ok:!cold},
    status:{platform:'ru',alerts:[],updated_at_unix:cold ? null : now},
    rotation:null,clash:[],changelog:[],
    news:{lol:[],cs2:[],deadlock:[],dota2:[],overwatch2:[],valorant:[]}
  };
}
async function upstream(req,res) {
  const url = new URL(req.url,'http://localhost');
  if(url.pathname==='/tts') {
    let buf='';
    for await (const part of req) buf+=part;
    const {voice} = JSON.parse(buf);
    if(voice==='ru-RU-SvetlanaNeural'){
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({message:'test '.repeat(70)}));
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
    env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',HOSTNAME:host,PORT:port,
         BOT_API_URL:api,BOT_API_TOKEN:token,BOT_CACHE_TTL_SECS:'5',TTS_DAEMON_URL:api+'/tts'}});
  for(let i=0;i<100;i++) {
    if(child.exitCode!==null) throw new Error('Сервер завершился при запуске');
    try {
      const probe=await sample('invalid');
      if (probe.status===400) return;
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
test('Неверный голос отклоняется без обращения к демону',async()=>{
  assert.equal((await sample('invalid')).status,400);
});
test('Запрос первых двух байтов MP3',async()=>{
  const r=await sample('en-female','bytes=0-1');
  assert.equal(r.status,206);
  assert.equal(r.headers.get('content-range'),'bytes 0-1/'+audio.length);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),audio.subarray(0,2));
});
test('TTS возвращает именно последние 10 байтов',async()=>{
  const r=await sample('en-female','bytes=-10');
  assert.equal(r.status,206);
  assert.equal(r.headers.get('content-range'),'bytes '+(audio.length-10)+'-'+(audio.length-1)+'/'+audio.length);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),audio.subarray(-10));
});
test('Ответ JSON от демона не должен становиться доступным как MP3',async()=>{
  const r=await sample('ru-female');
  assert.ok(!r.ok,'Вместо ошибки получен HTTP '+r.status+' с Content-Type '+r.headers.get('content-type'));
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
  const first=await (await live('en')).json();
  const count=hits.en;
  const second=await (await live('en')).json();
  assert.equal(first.source,'live');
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
  return r.ok ? r.json() : {source:'offline'};
}
test('После ошибки обновления кэша статус перестаёт быть безусловно live',async()=>{
  await (await live('ru')).json();
  await wait(5300);
  const result=await refresh('en','offline');
  assert.ok(result.source!=='live'||result.stale===true,'После 503 сохранена метка live без признака stale');
});
test('Ограничение 256 КиБ применяется к UTF-8 без Content-Length',async()=>{
  const r=await refresh('ru','big');
  assert.ok(r.source!=='live'||r.stale===true||r.bot.poll_cycles===0,'Приняты >360000 байт вместо 262144');
});
test('Пустой объект bot не считается полноценным снимком',async()=>{
  await wait(5300);
  const r=await refresh('en','bad');
  assert.ok(r.source!=='live'||r.stale===true||r.bot.poll_cycles===1,'Неполный ответ вытеснил корректные данные');
});

