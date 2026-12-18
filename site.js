'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
function select(buttons,index){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
const toggle=$('.toggle'),menu=$('#menu');
function setMenu(open){
  toggle.setAttribute('aria-expanded',open);
  toggle.setAttribute('aria-label',open?'关闭导航':'打开导航');
  menu.classList.toggle('open',open);
}
toggle.onclick=()=>setMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus()}
});
const links=all('nav a');
function track(){
  const anchor=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.33).pop();
  links.forEach(a=>a===anchor?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
let observer;
function watchSections(){
  observer?.disconnect();
  observer=new IntersectionObserver(track,{rootMargin:'0px 0px -'+Math.floor(innerHeight*.68)+'px 0px'});
  links.forEach(a=>observer.observe($(a.hash)));
  track();
}
watchSections();
window.addEventListener('resize',watchSections);
document.addEventListener('scrollend',track);

const messages=[
  $('#message').innerHTML,
  '<div class="kicker">WECA MISSION</div><h1>重塑<br><span>人机关系</span></h1><p>唯爱科技的使命</p>',
  '<div class="kicker">WECA VISION</div><h1>让直觉成为<br><span>人与机器的共同语言</span></h1><p>唯爱科技的愿景</p>'
];
let slide=0;
const ticks=all('.ticks button');
function show(n){
  slide=(n+messages.length)%messages.length;
  const photo=all('.art img')[slide];
  if(photo.dataset.src&&!photo.hasAttribute('src'))photo.src=photo.dataset.src;
  $('#home').dataset.slide=slide;
  $('#current').textContent='0'+(slide+1);
  select(ticks,slide);
  const message=$('#message');
  message.classList.remove('changed');
  message.innerHTML=messages[slide];
  void message.offsetWidth;
  message.classList.add('changed');
}
$('.prev').onclick=()=>show(slide-1);
$('.next').onclick=()=>show(slide+1);
ticks.forEach((b,i)=>b.onclick=()=>show(i));
let start;
$('.hero').addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
$('.hero').addEventListener('touchend',e=>{
  const end=e.changedTouches[0];
  if(start&&Math.abs(end.clientX-start.clientX)>60&&Math.abs(end.clientY-start.clientY)<45)
    show(slide+(start.clientX>end.clientX?1:-1));
},{passive:true});

const fields=[
 ['家用电器','冰箱、洗衣机、空调、电视、微波炉、电饭煲、油烟机、热水器'],
 ['智能家居','智能门锁、温控器、可视门铃'],
 ['商用零售','POS 机、手持终端、售货机'],
 ['仪器仪表','万用表、示波器、检测仪'],
 ['娱乐教育','掌机、早教机、数码相框'],
 ['母婴农业','监护器、温奶器、控制器']
];
$('#markets').innerHTML=fields.map(([name,text],i)=>'<article><img loading="lazy" src="assets/field'+i+'.webp" alt=""><h4>'+name+'</h4><p>'+text+'</p></article>').join('');
const clients=['A.O.史密斯','松下电器','美菱','欣旺达','追觅','凯度','长帝','Computime','华诺','美博','奥普'];
$('.logos').innerHTML=clients.map((c,i)=>'<img loading="lazy" src="assets/client'+i+'.webp" alt="'+c+'">').join('');
$('#copy').onclick=async()=>{
  const status=$('.tel span');
  try{
    await navigator.clipboard.writeText($('.tel b').textContent);
    status.textContent='号码已复制';
    $('#copy').innerHTML=icon('Check');
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('.tel b'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    status.textContent='已选中号码，请手动复制';
  }
  setTimeout(()=>{status.textContent='';$('#copy').innerHTML=icon('Copy')},3000);
};

const tabs=all('#catalog button');
const categories=['圆屏','矩形屏','中大尺寸矩形屏','长条屏与双圆屏','复合屏'];
const headers=['尺寸','分辨率','接口','亮度','可视尺寸','外形尺寸','应用领域'];
const source=(page,last)=>'<a class="source" href="WECA.pdf#page='+page+'" target="_blank" rel="noopener">查看公司介绍第 '+page+(last?' 至 '+last:'')+' 页 '+icon('ArrowUpRight')+'</a>';
function partView(index){
  const item=parts[index];
  const params=Object.entries(item.groups).map(([group,rows])=>'<h4>'+group+'</h4><dl>'+rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>').join('');
  return '<div class="showcase"><div class="preview"><h3>'+item.title+'</h3><img src="assets/part'+item.page+'-hd.webp" alt="'+item.tag+'"><p>'+item.desc+'。</p>'+source(item.page)+'</div><div class="specs">'+params+'</div></div>';
}
function customView(index){
  const rows=custom[index],page=22+index;
  return '<div class="custom" style="--cols:'+rows.length+'">'+rows.map(([name,data],i)=>'<article><img src="assets/custom'+page+'-'+i+'.webp" alt="'+name+'"><div><h4>'+name+'</h4><p>'+data.join('\n')+'</p></div></article>').join('')+'</div>'+source(page);
}
function tableView(){
  return '<table aria-label="产品规格总览"><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+specs.map(row=>'<tr>'+row.map((v,j)=>'<td data-title="'+headers[j]+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+source(18,21);
}
const chosen=[0,0,0];
function renderCatalog(tab){
  select(tabs,tab);
  const results=$('#results');
  if(tab===1){results.innerHTML=tableView();return}
  const options=tab===0?parts.map(p=>p.tag):categories;
  results.innerHTML='<div class="choices">'+options.map(t=>'<button>'+t+'</button>').join('')+'</div><div id="detail" aria-live="polite"></div>';
  const buttons=all('.choices button');
  function choose(i){
    chosen[tab]=i;
    select(buttons,i);
    $('#detail').innerHTML=tab===0?partView(i):customView(i);
    enablePhotoZoom();
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  choose(chosen[tab]);
}
tabs.forEach((t,i)=>t.onclick=()=>renderCatalog(i));
const viewer=$('#picture'), frame=$('.viewer-frame'), full=frame.querySelector('img');
let trigger;
function magnify(){
  const big=frame.classList.toggle('large');
  $('#zoom').textContent=big?'还原':'放大';
  $('#zoom').setAttribute('aria-pressed',String(big));
  $('#zoom-help').textContent=big?'滑动查看细节':'点按图片放大';
  if(big){
    frame.style.setProperty('--full',Math.max(frame.clientWidth,Math.min(frame.clientWidth*2.5,full.naturalWidth||1200))+'px');
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
    frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
  }
}
$('#zoom').onclick=full.onclick=magnify;
$('#dismiss').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.onclose=()=>{
  if(frame.classList.contains('large'))magnify();
  full.removeAttribute('src');
  trigger?.focus({preventScroll:true});
};
function enablePhotoZoom(){
  for(const img of all('.preview img,.custom img,.systems img')){
    if(img.closest('button'))continue;
    const b=document.createElement('button');
    b.className='photo';
    b.setAttribute('aria-label','查看大图，'+img.alt);
    img.replaceWith(b);
    b.append(img);
    b.insertAdjacentHTML('beforeend','<span class="expand">'+icon('ZoomIn')+'</span>');
    b.onclick=()=>{
      trigger=b;
      $('#picture-title').textContent=img.alt;
      full.alt=img.alt;
      full.src=img.currentSrc||img.src;
      viewer.showModal();
    };
  }
}
enablePhotoZoom();

renderCatalog(0);
