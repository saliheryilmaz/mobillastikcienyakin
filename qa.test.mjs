import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync,cpSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {tmpdir} from 'node:os';
const dirs=['','anadolu-yakasi','avrupa-yakasi','anadolu-yakasi/kuzey-marmara','avrupa-yakasi/kuzey-marmara','yerinde-lastik-tamiri','mobil-lastik-degisimi','stepne-montaji','lastik-yol-yardimi','iletisim','calismalar','servis-ucreti','anadolu-yakasi/ilceler','avrupa-yakasi/ilceler'];
const build=(env={},cwd=process.cwd())=>{
 const out=mkdtempSync(path.join(tmpdir(),'site-qa-'));
 execFileSync(process.execPath,['build.mjs'],{cwd,env:{...process.env,SITE_OUTPUT:out,VERCEL_ENV:'production',SERVICE_PHONE:'',SERVICE_24H:'false',...env},stdio:'pipe'});
 return out;
};
test('14 sayfa, bağlantılar, görseller, numara ve SEO',()=>{
 const out=build(), titles=new Set(),desc=new Set();
 const read=file=>readFileSync(path.join(out,file),'utf8');
 const sitemap=read('sitemap.xml');
 for(const dir of dirs){
 const html=read(path.join(dir,'index.html'));
 const url='https://www.mobillastikcienyakin.com.tr/'+(dir?dir+'/':'');
 assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 const noindex=html.includes('content="noindex,follow"');
 assert.equal(sitemap.includes('<loc>'+url+'</loc>'),!noindex);
 assert.equal(html.match(/<h1>/g)?.length,1);
 titles.add(html.match(/<title>(.*?)<\/title>/)[1]);desc.add(html.match(/name="description" content="([^"]+)/)[1]);
 assert.equal(JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1]).url,url);
 assert.ok(html.includes('0534 393 70 54'));
 const chats=[...html.matchAll(/class="chat-action" href="([^"]+)"/g)];
 assert.equal(chats.length,2);
 for(const [,href] of chats){
  const chat=new URL(href);
  assert.equal(chat.origin+chat.pathname,'https://wa.me/905343937054');
  assert.ok(chat.searchParams.get('text')?.includes('mobil lastik servisi'));
 }
 for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(ref.startsWith('tel:')){assert.equal(ref,'tel:+905343937054');continue;}
 if(ref.startsWith('https:'))continue;
 const [route,id]=ref.split('#');
 const file=route?path.join(out,route,route.endsWith('/')?'index.html':''):path.join(out,dir,'index.html');
 assert.ok(existsSync(file),ref);if(id)assert.ok(readFileSync(file,'utf8').includes('id="'+id+'"'),ref);
 }
 }
 assert.equal(titles.size,dirs.length);assert.equal(desc.size,dirs.length);assert.ok(read('robots.txt').includes('sitemap.xml'));
});
test('galeriye çalışma ekleme ve hatalı dosya kontrolü',()=>{
 const cwd=mkdtempSync(path.join(tmpdir(),'gallery-qa-'));
 for(const name of ['assets','content.mjs','build.mjs'])cpSync(name,path.join(cwd,name),{recursive:true});
 mkdirSync(path.join(cwd,'assets/calismalar'),{recursive:true});
 cpSync('assets/service-1.jpg',path.join(cwd,'assets/calismalar/ornek.jpg'));
 const data=[{image:'ornek.jpg',title:'Test & kontrol',description:'Test işlemi'}];
 writeFileSync(path.join(cwd,'calismalar.json'),JSON.stringify(data));
 const out=build({},cwd);
 assert.ok(readFileSync(path.join(out,'calismalar/index.html'),'utf8').includes('Test &amp; kontrol'));
 assert.ok(readFileSync(path.join(out,'sitemap.xml'),'utf8').includes('/calismalar/'));
 data[0].image='../ornek.jpg';writeFileSync(path.join(cwd,'calismalar.json'),JSON.stringify(data));assert.throws(()=>build({},cwd));
});
test('telefon ve çalışma saatleri',()=>{
 assert.throws(()=>build({SERVICE_PHONE:'abc'}));
 const out=build({SERVICE_PHONE:'+90 555 000 00 00',SERVICE_24H:'true'});
 const html=readFileSync(path.join(out,'index.html'),'utf8');assert.ok(html.includes('tel:+905550000000'));assert.ok(html.includes('7/24 lastikçi'));
});
