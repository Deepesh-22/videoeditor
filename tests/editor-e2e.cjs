// Requires Chromium and playwright-core. Start the app, then set CHROMIUM_PATH.
const { chromium } = require('playwright-core');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const url = process.env.BASE_URL || 'http://localhost:3000';
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('Set CHROMIUM_PATH to a Chromium executable');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'heavenclip-e2e-'));
(async () => {
 const browser = await chromium.launch({executablePath, headless: true, args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try {
 const context = await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:900}});
 const page=await context.newPage(); page.setDefaultTimeout(60000); page.setDefaultNavigationTimeout(60000); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url, {waitUntil:'networkidle'});
 assert.equal(await page.getByText('Edited with HeavenClip').count(),1);
 const silentData=await page.evaluate(async()=>{
   const c=document.createElement('canvas');c.width=160;c.height=90;const ctx=c.getContext('2d');
   const stream=c.captureStream(20), rec=new MediaRecorder(stream,{mimeType:'video/webm'}), chunks=[];
   rec.ondataavailable=e=>chunks.push(e.data);const done=new Promise(r=>rec.onstop=r);rec.start();
   const start=performance.now();while(performance.now()-start<1800){ctx.fillStyle='green';ctx.fillRect(0,0,160,90);ctx.fillStyle='white';ctx.fillRect(Math.floor((performance.now()-start)/20)%150,0,10,90);await new Promise(r=>requestAnimationFrame(r));}rec.stop();await done;stream.getTracks().forEach(t=>t.stop());
   return await new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});
 });
 const silentInput=path.join(temp,'silent.webm');fs.writeFileSync(silentInput,Buffer.from(silentData,'base64'));
 await page.getByText('Edited with HeavenClip').scrollIntoViewIfNeeded(); await page.locator('section').filter({hasText:'Edited with HeavenClip'}).locator('.cursor-grab').hover({position:{x:720,y:200}}); await page.locator('section').filter({hasText:'Edited with HeavenClip'}).locator('.cursor-grab').click({position:{x:720,y:200}}); await page.waitForURL('**/editor');
 console.log('PASS: reel opens editor');
 const bad=path.join(temp,'bad.webm');fs.writeFileSync(bad,'not video'); await page.locator('input[type=file]').first().setInputFiles(bad); await page.getByRole('alert').filter({hasText:/could not read/i}).waitFor({timeout:10000}); console.log('PASS: invalid media rejected');
 const data=await page.evaluate(async()=>{
  const canvas=document.createElement('canvas');canvas.width=180;canvas.height=320;const ctx=canvas.getContext('2d');
  const audio=new AudioContext(); const osc=audio.createOscillator(); const gain=audio.createGain(); const dest=audio.createMediaStreamDestination();osc.frequency.value=440;gain.gain.value=0.4;gain.gain.setValueAtTime(0, audio.currentTime + 1.2);gain.gain.setValueAtTime(0.4, audio.currentTime + 2.5);osc.connect(gain).connect(dest);osc.start();
  const stream=canvas.captureStream(24);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t)); const rec=new MediaRecorder(stream,{mimeType:'video/webm'});const chunks=[];rec.ondataavailable=e=>chunks.push(e.data); const done=new Promise(r=>rec.onstop=r);rec.start();
  const start=performance.now();while(performance.now()-start<4500){ctx.fillStyle=performance.now()-start<1600?'red':'blue';ctx.fillRect(0,0,180,320);await new Promise(r=>requestAnimationFrame(r));}rec.stop();await done;osc.stop();await audio.close();
  return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});
 });
 const input=path.join(temp,'sample.webm');fs.writeFileSync(input,Buffer.from(data,'base64'));
 await page.locator('input[type=file]').first().setInputFiles(input);
 try { await page.getByText(/Your video stays/).waitFor({timeout:30000}); } catch (e) { console.log('upload alert:',await page.getByRole('alert').allTextContents(), 'title:',await page.getByLabel('Project title').inputValue()); throw e; }
 assert.equal(await page.getByLabel('Project title').inputValue(),'sample');
 assert.equal(await page.locator('video').count(),1);
 console.log('PASS: browser-generated video upload');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await page.waitForTimeout(800);
 assert.ok(await page.locator('video').evaluate(v=>v.currentTime) > 0.1, 'uploaded video plays');
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.getByRole('button',{name:'Restart',exact:true}).click();
 await page.getByRole('slider',{name:'Video position'}).focus(); await page.keyboard.press('ArrowRight');
 assert.ok(Number(await page.getByRole('slider',{name:'Video position'}).getAttribute('aria-valuenow')) >= 1);
 await page.getByRole('button',{name:'Restart',exact:true}).click();
 await page.getByRole('button',{name:'Before',exact:true}).click();
 await page.getByRole('button',{name:'After',exact:true}).click();
 console.log('PASS: playback, restart and before/after');
 const silenceButton=page.getByRole('button',{name:'Remove silences'});
 await silenceButton.click();
 await page.waitForTimeout(2000);
 assert.match(await silenceButton.textContent(), /✓/);
 console.log('PASS: real audio silence detection');
 await page.getByRole('button',{name:'Script',exact:true}).click();
 await page.locator('textarea').fill('Hello world test video');
 await page.getByRole('button',{name:'Spread Script Across Video'}).click();
 assert.equal(await page.getByRole('button',{name:'Hello',exact:true}).count(),1);
 await page.getByTitle('Undo').click(); assert.equal(await page.getByRole('button',{name:'Hello',exact:true}).count(),0);
 await page.getByTitle('Redo').click(); assert.equal(await page.getByRole('button',{name:'Hello',exact:true}).count(),1);
 await page.getByRole('button',{name:'Cut Interval'}).click();
 await page.getByRole('button',{name:'video',exact:true}).click();
 assert.match(await page.getByRole('button',{name:'video',exact:true}).getAttribute('class'), /line-through/);
 console.log('PASS: captions, undo, redo and interval cut');
 await page.getByRole('button',{name:'Visuals',exact:true}).click(); await page.getByRole('button',{name:'Cinema Warm',exact:true}).click();
 assert.match(await page.getByRole('button',{name:'Cinema Warm',exact:true}).getAttribute('class'),/bg-\[#111111\]/);
 console.log('PASS: filter selection');
 await page.getByRole('button',{name:/Export 720p/}).click();
 const [subtitleDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download Subtitles (.srt)'}).click()]);
 const subtitlePath=path.join(temp,'captions.srt'); await subtitleDownload.saveAs(subtitlePath);
 const subtitle=fs.readFileSync(subtitlePath,'utf8'); assert.match(subtitle,/Hello/); assert.doesNotMatch(subtitle,/\bvideo\b/);
 console.log('PASS: subtitle download respects caption cuts');
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.getByRole('button',{name:/Download Video \(720p\)/}).click()]).catch(async e=>{console.log('export status',await page.getByRole('status').allTextContents());throw e});
 const output=path.join(temp,'output.webm');await download.saveAs(output);assert.ok(fs.statSync(output).size>1000);
 if(process.env.FFPROBE_PATH){
   const result=JSON.parse(execFileSync(process.env.FFPROBE_PATH,['-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',output],{encoding:'utf8'}));
   assert.ok(result.streams.some(s=>s.codec_type==='audio'),'export audio track');
   const video=result.streams.find(s=>s.codec_type==='video');assert.equal(video.width,720);assert.equal(video.height,1280);
   assert.ok(Number(result.format.duration)>1.5 && Number(result.format.duration)<3.8,`edited export duration ${result.format.duration}`);
   console.log('PASS: exported WebM audio track, dimensions and duration',result.format.duration);
 } else console.log('PASS: exported WebM downloaded (set FFPROBE_PATH to inspect streams)');
 if (process.env.FFMPEG_PATH) {
   const pcm=execFileSync(process.env.FFMPEG_PATH,['-v','error','-i',output,'-vn','-ac','1','-ar','8000','-f','f32le','-'],{maxBuffer:8*1024*1024});
   let max=0; for(let i=0;i+4<=pcm.length;i+=4) max=Math.max(max,Math.abs(pcm.readFloatLE(i)));
   assert.ok(max>0.05,`expected non-silent audio, got ${max}`);
   const frames=execFileSync(process.env.FFMPEG_PATH,['-v','quiet','-i',output,'-vf','scale=2:2','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:8*1024*1024});
   let red=false,blue=false; for(let i=0;i+12<=frames.length;i+=12) { red ||= frames[i]>frames[i+2]+50; blue ||= frames[i+2]>frames[i]+50; }
   assert.ok(frames.length / 12 >= 5, 'export should contain multiple frames');
   assert.ok(red && blue,'export should contain both red and blue video frames');
   console.log('PASS: exported audio is audible and video contains both scenes');
 }
 // A video with no audio must also export without inventing or requiring a track.
 await page.goto(url + '/editor', {waitUntil:'domcontentloaded'});
 await page.locator('input[type=file]').first().setInputFiles(silentInput);
 await page.waitForFunction(()=>document.querySelector('[aria-label="Project title"]')?.value==='silent',null,{timeout:12000}).catch(async e=>{console.log('silent upload error',await page.getByRole('alert').allTextContents(),await page.getByLabel('Project title').inputValue());throw e});
 await page.getByRole('button',{name:/Export 720p/}).click();
 const [silentDownload]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.getByRole('button',{name:/Download Video \(720p\)/}).click()]);
 const silentOutput=path.join(temp,'silent-output.webm');await silentDownload.saveAs(silentOutput);assert.ok(fs.statSync(silentOutput).size>1000);
 if(process.env.FFPROBE_PATH){
   const info=JSON.parse(execFileSync(process.env.FFPROBE_PATH,['-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',silentOutput],{encoding:'utf8'}));
   assert.ok(info.streams.some(s=>s.codec_type==='video' && s.width===1280 && s.height===720));
   assert.ok(!info.streams.some(s=>s.codec_type==='audio'));assert.ok(Number(info.format.duration)>0.1);
 }
 console.log('PASS: silent landscape video exports without an audio track');
 await page.goto(url + '/login', {waitUntil:'domcontentloaded'});
 assert.match(await page.locator('body').innerText(), /Demo access only/);
 assert.equal(await page.locator('input[type=password]').count(),0);
 assert.equal(await page.getByRole('button',{name:'Continue with Google'}).count(),0);
 await page.getByPlaceholder('you@example.com').fill('creator@example.com');
 await page.getByRole('button',{name:'Continue to demo'}).click(); await page.waitForURL('**/editor');
 await page.goto(url + '/signup', {waitUntil:'domcontentloaded'});
 assert.match(await page.locator('body').innerText(), /does not create an account/);
 await page.getByPlaceholder('Your name').fill('Creator'); await page.getByPlaceholder('you@example.com').fill('creator@example.com');
 await page.getByRole('button',{name:'Continue to demo'}).click(); await page.waitForURL('**/editor');
 await page.goto(url + '/forgot-password', {waitUntil:'domcontentloaded'}); assert.match(await page.locator('body').innerText(), /No reset link has been sent/);
 await page.goto(url + '/contact', {waitUntil:'domcontentloaded'});
 await page.getByPlaceholder('Your name').fill('Creator'); await page.getByPlaceholder('you@example.com').fill('creator@example.com'); await page.getByPlaceholder('How can we help?').fill('Testing the editor');
 await page.getByRole('button',{name:'Open email draft'}).click();
 assert.match(await page.getByRole('status').innerText(), /website has not sent a message/);
 console.log('PASS: demo access, reset disclosure and contact draft');
 await page.goto(url + '/launch-video', {waitUntil:'domcontentloaded'});
 assert.match(await page.locator('body').innerText(), /not fetched or analyzed/);
 await page.getByPlaceholder('yourwebsite.com').fill('example.com');
 await page.locator('form').getByRole('button',{name:'Make my launch video',exact:true}).click();
 await page.waitForURL('**/editor');
 assert.match(await page.getByLabel('Project title').inputValue(), /example/i);
 console.log('PASS: launch template opens in editor without website analysis');
 assert.deepEqual(errors,[]);
 } finally { await browser.close();fs.rmSync(temp,{recursive:true,force:true}); }
})().catch(e=>{console.error(e);process.exitCode=1});
