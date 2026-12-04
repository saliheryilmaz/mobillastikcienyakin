import {mkdir,cp,writeFile,readFile,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {regions,services,districts} from './content.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const out=process.env.SITE_OUTPUT || path.join(root,'dist');
const base='https://www.mobillastikcienyakin.com.tr';
const phone=(process.env.SERVICE_PHONE||'+905343937054').replace(/[\s()-]/g,'');
if(!/^\+90[1-9]\d{9}$/.test(phone)) throw Error('Geçersiz servis numarası');
const number='0'+phone.slice(3,6)+' '+phone.slice(6,9)+' '+phone.slice(9,11)+' '+phone.slice(11);
const always=process.env.SERVICE_24H==='true';
const gallery=JSON.parse(await readFile(path.join(root,'calismalar.json'),'utf8'));
for(const g of gallery){
 if(!/^[\w-]+\.(?:jpe?g|webp|png)$/i.test(g.image)||!g.title?.trim()||!g.description?.trim()) throw Error('Fotoğraf adı, başlığı ve açıklaması gerekli');
 await access(path.join(root,'assets/calismalar',g.image));
}
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,label)=>`<a href="/${url}/">${label}</a>`;
const brand=`<a class="brand" href="/" aria-label="Mobil Lastikçi İstanbul ana sayfa"><img class="brand-icon" src="/assets/amblem.svg" width="42" height="42" alt=""><span class="brand-title">MOBİL<strong>LASTİKÇİ</strong></span></a>`;
const dial=`<a class="dial" data-contact="phone" href="tel:${phone}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 3 4-1 3 5-3 3c1 3 3 5 6 6l3-3 5 3-1 4c-1 3-7 2-12-2S1 7 4 3Z"/></svg>${number}</a>`;
function photo(filename, attributes=''){
 const small=filename.replace('.jpg','-small.jpg');
 return `<picture><source media="(max-width: 700px)" srcset="/assets/${small}"><img src="/assets/${filename}" alt="" ${attributes}></picture>`;
}
const chatUrl = 'https://wa.me/' + phone.slice(1) + '?text=' + encodeURIComponent('Merhaba, mobil lastik servisi için bilgi almak istiyorum.');
const whatsapp = `<a class="chat-action" href="${chatUrl}" data-contact="whatsapp"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.4-4.7A9 9 0 1 1 21 11.5Z"/><path d="M8 7c0 5 4 9 9 9l.5-2.5-3-1-1 1c-1.5-.6-2.6-1.8-3.2-3.3l1-1L10 7Z" fill="currentColor" stroke="none"/></svg>WhatsApp’tan yaz</a>`;
const header=`<header><div class="container nav">${brand}<span class="mobile-city">İSTANBUL</span><nav aria-label="Ana menü"><a href="/#hizmetler">Hizmetler</a><a href="/#bolgeler">Bölgeler</a>${link('calismalar','Çalışmalar')}${link('iletisim','İletişim')}</nav><div class="nav-contact">${whatsapp}${dial}</div></div></header>`;
const footer=`<footer><div class="container foot">${brand}<div>${link('servis-ucreti','Servis ücreti')} · ${link('calismalar','Çalışmalarımız')} · ${link('iletisim','İletişim')}</div>${dial}</div></footer><div class="mobile-dial">${dial.replace(number,'Servisi ara')}${whatsapp}</div>`;
const zones=`<section id="bolgeler" class="dark"><div class="container"><div class="eyebrow">Hizmet bölgeleri</div><h2>Hangi yakadasınız?</h2><div class="zones">${regions.map(r=>`<article><h3>${r.name}</h3><p>${r.intro}</p>${link(r.slug,'Şehir içi servis')} ${link(r.slug+'/ilceler','İlçeni seç')} ${link(r.slug+'/kuzey-marmara','Kuzey Marmara servisi')}</article>`).join('')}</div></div></section>`;
const cards=`<section class="container section" id="hizmetler"><div class="eyebrow">Mobil servis</div><h2>Lastiğiniz için ne gerekiyor?</h2><div class="cards">${services.slice(0,3).map(s=>`<a class="card" href="/${s.slug}/">${photo(s.image,'loading="lazy"')}<div><h3>${s.name}</h3><p>${s.intro}</p><b>Hizmeti incele</b></div></a>`).join('')}</div><p class="extra">${link('lastik-yol-yardimi','Yolda kaldım · Lastik yol yardımı')}</p></section>`;
const faq=`<section class="container section"><div class="eyebrow">Sık sorulanlar</div><h2>Servis çağırmadan önce</h2>${[['En yakın lastikçi ne zaman gelebilir?','Konumunuzu ve seyir yönünüzü telefonla bildirin. Ekip müsaitliğini ve tahmini varış süresini öğrenin.'],[always?'7/24 lastikçi hizmeti var mı?':'Gece servis alabilir miyim?',always?'Servis hattı haftanın her günü 24 saat hizmet verir.':'Gece servis uygunluğunu arayarak teyit edin.'],['Fiyat nasıl belirleniyor?','Konum, araç ve işlem türü fiyatı etkiler. Ekibin yola çıkmasından önce toplam tutarı sorun.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
const pages=[];
function page(slug,title,desc,body,type='Service',index=true){ pages.push({slug,title,desc,body,type,index}); }
const homeIntro='İstanbul Anadolu ve Avrupa yakasında yerinde lastik tamiri, lastik değişimi ve Kuzey Marmara Otoyolu için mobil servis.';
page('','İstanbul Mobil Lastikçi | Yerinde Lastik Tamiri ve Yol Yardımı',homeIntro,`<section class="hero">${photo('hero.jpg','fetchpriority="high"')}<div class="container heroInner"><div class="eyebrow">İstanbul · Mobil lastik servisi</div><h1>Lastik servisi,<br><em>olduğunuz yerde.</em></h1><p>${homeIntro}</p><div class="actions">${dial}<a href="#hizmetler">Hizmetleri incele</a></div></div></section><div class="belt"><div class="container"><b>SERVİS AĞI</b>${regions.map(r=>link(r.slug,r.name)).join('')}<a href="#bolgeler">Kuzey Marmara</a></div></div>${cards}${zones}${faq}`);
function detail(name,kicker,intro,img,sections,extra=''){
 return `<section class="detail"><div class="container detailgrid"><div><a class="crumb" href="/">Ana sayfa</a><div class="eyebrow">${kicker}</div><h1>${name}</h1><p>${intro}</p>${dial}</div>${photo(img)}</div></section><section class="container section reading">${sections.map(([h,p])=>`<article><h2>${h}</h2><p>${p}</p></article>`).join('')}${extra}</section>`;
}
for(const s of services)page(s.slug,s.name+' | İstanbul Mobil Lastikçi',s.intro,detail(s.name,'Yerinde servis',s.intro,s.image,s.sections)+zones);
page('servis-ucreti','Mobil Lastikçi Servis Ücreti | İstanbul','Yerinde lastik tamiri, stepne montajı ve değişim için konuma ve işlem türüne göre fiyat bilgisi alın.',detail('Servis ücreti','Fiyat bilgisi','İlçe, araç modeli ve gereken işlemi ileterek yola çıkış öncesi fiyat isteyin.','service-1.jpg',[
 ['Toplam ücret nasıl belirlenir?','Servise ulaşım, uygulanacak işlem ve gerekirse yeni lastik bedeli toplamı etkiler. Ararken yol ücretinin ve malzemenin teklife dahil olup olmadığını sorun.'],
 ['Hangi bilgileri göndermeliyim?','WhatsApp üzerinden konumunuzu, lastik yanağındaki ölçüyü ve hasarın fotoğrafını paylaşabilirsiniz. Stepne montajı için jantlı yedeğinizin bulunup bulunmadığını belirtin.']
 ])+zones);
for(const r of regions){
 const description=r.name+' ilçelerinde mobil lastikçi için konumunuza servis uygunluğunu sorun. İlçenizi seçerek WhatsApp üzerinden ekip ve ücret bilgisi alın.';
 const entries=districts[r.slug].map(name=>{
  const message='Merhaba, '+name+' ilçesinde mobil lastik servisi için uygunluk ve ücret bilgisi alabilir miyim?';
  return `<li><a href="https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}" data-contact="whatsapp" aria-label="${name} için WhatsApp üzerinden servis uygunluğunu sor">${name}</a></li>`;
 }).join('');
 page(r.slug+'/ilceler',r.name+' İlçeleri | Mobil Lastikçi',description,`<section class="container section"><div class="eyebrow">${r.name}</div><h1>İlçenizde mobil lastik servisi</h1><p>İlçenize dokunun, WhatsApp üzerinden servis uygunluğunu sorun. Mesaja mahalle ve caddeyi ekleyerek ekibin size ulaşma süresini öğrenebilirsiniz.</p>${r.slug==='anadolu-yakasi'?'<p>Adalar için ulaşım ve araç erişimi ayrıca teyit edilir.</p>':''}<ul class="districts">${entries}</ul>${link(r.slug+'/kuzey-marmara','Otoyoldayım · Kuzey Marmara servisi')}</section>${cards}`,'CollectionPage');

 page(r.slug,r.name+' Mobil Lastikçi | İstanbul',r.intro,detail(r.name+' mobil lastikçi','Bölge servisi',r.intro,'hero.jpg',[
  ['En yakın mobil lastikçiye nasıl ulaşırım?',r.detail],
  ['Lastik yol yardımı için ne söylemeliyim?','Hangi lastiğin hasar gördüğünü ve araçta stepne olup olmadığını belirtin. Ekibin konumunuza ulaşma süresini, yerinde tamir veya değişim seçeneklerini ve yol dahil toplam ücreti ararken sorun.'],
  [always?'7/24 lastik servisi':'Gece servis uygunluğu',always?'Servis hattını haftanın her günü, gece ve gündüz arayabilirsiniz. Ekibin bulunduğunuz ilçeye tahmini varış süresini telefonda öğrenin.':'Gece yolda kaldıysanız, bulunduğunuz ilçede o saat için ekip uygunluğunu servis hattından öğrenin.']
 ],link(r.slug+'/ilceler',r.name+' ilçelerini gör')+' · '+link(r.slug+'/kuzey-marmara','Kuzey Marmara · '+r.name))+cards);
 page(r.slug+'/kuzey-marmara','Kuzey Marmara Lastikçisi | '+r.name,r.highway,detail('Kuzey Marmara lastikçisi',r.name,r.highway,'service-2.jpg',[['Gişe, kavşak ve kilometre',r.detail],['Arama sırasında','Aracın türünü, sorunlu lastiği ve stepne durumunu paylaşın. Ekip erişimi, tahmini süreyi ve ücreti konuma göre değerlendirsin.']],link(r.slug,r.name+' şehir içi servis'))+cards);
}
page('iletisim','Mobil Lastikçi Telefonu | İstanbul Servis Hattı','İstanbul mobil lastikçi telefon numarası '+number+'. İlçe, yol ve lastik bilgileriyle servis ekibine ulaşın.',detail('Servis hattı','İletişim','Konumunuza servis uygunluğunu, tahmini varış süresini ve ücreti öğrenmek için arayın.','service-3.jpg',[['Servis telefonu',number],['Ararken hazır bulundurun','İlçenizi, araç modelini ve lastik ölçüsünü belirtin. Otoyoldaysanız son çıkış ve seyir yönü, otoparktaysanız kat bilgisi ekibin size ulaşmasını kolaylaştırır.']])+zones,'ContactPage');
page('calismalar','Araç Çalışmaları | Mobil Lastikçi İstanbul','Yerinde lastik servisi sırasında yapılan araç çalışmalarından fotoğraflar ve işlem açıklamaları.',`<section class="container section"><div class="eyebrow">Servis arşivi</div><h1>Araç çalışmaları</h1>${gallery.length?'<div class="gallery">'+gallery.map(g=>`<figure><a href="/assets/calismalar/${g.image}"><img loading="lazy" src="/assets/calismalar/${g.image}" alt="${esc(g.description)}"></a><figcaption><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p></figcaption></figure>`).join('')+'</div>':'<p>İlk servis fotoğrafları yakında burada. Şimdilik aşağıdan araçlara uygulanan işlemleri inceleyebilirsiniz.</p>'}</section>${cards}`,'CollectionPage',gallery.length>0);
await mkdir(out,{recursive:true});await cp(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
for(const p of pages){
 const url=base+'/'+(p.slug?p.slug+'/':'');
 const json={'@context':'https://schema.org','@type':p.type,name:p.title,url,description:p.desc,...(p.type==='Service'?{areaServed:'İstanbul',provider:{'@type':'Organization',name:'Mobil Lastikçi İstanbul',telephone:phone,url:base}}:{})};
 const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${p.title}</title><meta name="description" content="${p.desc}"><link rel="canonical" href="${url}">${p.index?'':'<meta name="robots" content="noindex,follow">'}<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}/assets/hero.jpg"><link rel="icon" href="/assets/amblem.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/servis-v6.css"><script type="application/ld+json">${JSON.stringify(json)}</script></head><body><a class="skip" href="#icerik">İçeriğe geç</a>${header}<main id="icerik">${p.body}</main>${footer}</body></html>`;
 const dir=path.join(out,p.slug);await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),html);
}
await writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
await writeFile(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.filter(p=>p.index).map(p=>'<url><loc>'+base+'/'+(p.slug?p.slug+'/':'')+'</loc></url>').join('')+'</urlset>');
