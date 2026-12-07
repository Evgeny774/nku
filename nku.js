const $=id=>document.getElementById(id);
const board={cat:'Визуализация',company:'Blender',title:'Распределительный щит 1ЩР-3 / 1ЩР-4',notes:[],photos:[['detail.png','Ошиновка распределительного щита'],['open.png','Внутренняя компоновка'],['closed.png','Общий вид щита']]};
const src=(file,suffix='')=>''+file.replace(/\.[^.]+$/,suffix+'.webp');
function el(parent,tag,text){const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e}
function image(parent,file,alt){const img=el(parent,'img');img.loading='lazy';img.alt=alt;img.src=src(file);return img}
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open);$('menu').textContent=open?'×':'☰'}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});
let hero=0;
function slide(delta){
 hero=(hero+delta+3)%3;const [file,title]=board.photos[hero];
 $('front').src=src(file,'-large');$('front').alt=title;$('caption').textContent=title;$('count').textContent='0'+(hero+1)+' / 03  ·  BLENDER'
}
$('prev').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);$('cover').onclick=()=>openProject('board',hero);
for(const i of [1,2,0]){const b=el($('renders'),'button');image(b,board.photos[i][0],'');el(b,'span',['Ошиновка','Компоновка','Общий вид'][i]);b.onclick=()=>openProject('board',i)}
const display=[
 ['fans',2,'fan'],['cutting',0,'sheet'],['parametric',1,'model'],['hydraulics',0,''],
 ['series',0,'sheet'],['assembly',0,''],['gas',1,'cad'],['rack',0,'cad'],['motor',3,''],['documentation',0,'']
];
const library={board};
for(const [i,item] of projects.entries()){
 const [key,cover,crop]=display[i];library[key]=item;
 const button=el($('grid'),'button');button.className='card';button.dataset.category=item.cat;
 const frame=el(button,'figure');
 if(key==='cutting'){
  frame.className='comparison';
  el(frame,'small','Машинное время · мин / деталь');
  el(frame,'b','6,87 → 1,04');
  el(frame,'i');el(frame,'i');
 }else image(frame,item.photos[cover][0],'').dataset.crop=crop;
 const body=el(button,'div');el(body,'span','↗');el(body,'small',item.company+' / '+item.cat);el(body,'h3',item.title);el(body,'p',item.summary);button.onclick=()=>openProject(key,cover)
}
const grid=$('grid');
const cards=[...grid.children];
for(const i of [6,1,7,0,2,3,4,5,8,9])grid.append(cards[i]);
const filters=document.querySelector('.filters');
let filter='Все',expanded=false;
function filterCards(){
 const cards=[...$('grid').children],all=filter==='Все';
 for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===filter);
 cards.forEach((c,i)=>c.hidden=all?(!expanded&&i>=3):filter!==c.dataset.category);
 $('more').hidden=!all;$('more').textContent=expanded?'Свернуть галерею ↑':'Все проекты ('+cards.length+') ↓'
}
for(const category of ['Все',...new Set(projects.map(p=>p.cat))]){
 const b=el(filters,'button',category);b.onclick=()=>{filter=category;expanded=false;filterCards()}
}
$('more').onclick=()=>{expanded=!expanded;filterCards();if(!expanded)$('gallery').scrollIntoView();else $('grid').children[3].focus()};filterCards();
const dialog=document.querySelector('dialog');
let key,index,origin;
function photo(n){
 const list=library[key].photos;index=(n+list.length)%list.length;
 const [file,alt]=list[index];$('photo').src=$('full').href=$('original').href=''+file;
 $('photo').alt=alt;$('legend').textContent=(index+1)+' / '+list.length+' · '+alt;
 $('back').hidden=$('forward').hidden=list.length<2;
 [...$('thumbs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
function renderDialog(id,n){
 key=id;const item=library[key];$('title').textContent=item.title;$('category').textContent=item.company+' / '+item.cat;
 $('description').replaceChildren();if(item.summary)el($('description'),'p',item.summary);for(const note of item.notes)el($('description'),'p',note);
 $('thumbs').replaceChildren();
 if(item.photos.length>1)item.photos.forEach(([file,alt],i)=>{const b=el($('thumbs'),'button');b.setAttribute('aria-label',alt);image(b,file,'');b.onclick=()=>change(i)});
 photo(n);if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function fragment(id,n){return '#project/'+id+'/'+(n+1)}
function openProject(id,n){origin=document.activeElement;history.pushState({gallery:true},'',fragment(id,n));renderDialog(id,n)}
function change(n){photo(n);history.replaceState(history.state,'',fragment(key,index))}
function closeProject(){
 if(history.state?.gallery)history.back();
 else{history.replaceState(null,'',key==='board'?'#work':'#gallery');dialog.close();$(key==='board'?'work':'gallery').scrollIntoView()}
}
$('close').onclick=closeProject;dialog.oncancel=e=>{e.preventDefault();closeProject()};
$('back').onclick=()=>change(index-1);$('forward').onclick=()=>change(index+1);
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')change(index-1);if(e.key==='ArrowRight')change(index+1)};
dialog.onclick=e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeProject()};
function route(){
 const [type,id,n]=location.hash.slice(1).split('/');
 if(type==='project'&&Object.hasOwn(library,id)){renderDialog(id,Number.isSafeInteger(+n)&&+n>0?+n-1:0);return}
 if(dialog.open){dialog.close();origin?.focus({preventScroll:true});return}
 
}
window.addEventListener('hashchange',route);route();
function swipe(target,move){
 let x,y;target.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 target.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))move(dx<0?1:-1)},{passive:true})
}
swipe($('cover'),slide);swipe($('photo'),d=>change(index+d));
if(location.protocol==='file:')document.querySelectorAll('.pdf').forEach(a=>a.removeAttribute('download'));
