'use strict';

const WorkLinks = (() => {
  const types = {
    sheets:{label:'Google Sheets',icon:'table_chart'},
    forms:{label:'Google Forms',icon:'assignment'},
    docs:{label:'Google Docs',icon:'description'},
    calendar:{label:'Google Calendar',icon:'calendar_month'},
    appsheet:{label:'AppSheet',icon:'apps'},
    system:{label:'ระบบงาน เว็บไซต์ System',icon:'language'}
  };
  const normalize = (value) => String(value ?? '').normalize('NFC').toLocaleLowerCase('th')
    .replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/[\p{P}\p{S}]+/gu,' ').replace(/\s+/g,' ').trim();
  const compact = value => normalize(value).replace(/\s/g,'');
  function validate(data) {
    if (!Array.isArray(data?.categories)||!data.categories.length) throw new Error('ไม่พบหมวดหมู่ลิงก์');
    const ids = new Set();
    function unique(id) {
      if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error('ID ไม่ถูกต้องหรือซ้ำกัน');
      ids.add(id);
    }
    for (const category of data.categories) {
      unique(category.id);
      if (typeof category.title!=='string'||!category.title.trim()||typeof category.description!=='string'||!Array.isArray(category.links)) throw new Error('ข้อมูลหมวดหมู่ไม่ถูกต้อง');
      for (const link of category.links) {
        unique(link.id);
        if (typeof link.title!=='string'||!link.title.trim()||typeof link.url!=='string'||!Object.hasOwn(types,link.type)) throw new Error('ข้อมูลลิงก์ไม่ถูกต้อง');
        if (new URL(link.url).protocol!=='https:' || /\s/.test(link.url)) throw new Error('URL ไม่ถูกต้อง ต้องเป็น HTTPS และไม่มีช่องว่าง');
      }
    }
    return data.categories;
  }
  function filter(categories,query) {
    const q=normalize(query);
    if(!q)return categories;
    const words=q.split(' ');
    return categories.map(c=>({...c,links:c.links.filter(link=>{
      const text=normalize([c.title,c.description,link.title,types[link.type].label,link.keywords??''].join(' '));
      const packed=compact(text);
      return words.every(term=>text.includes(term)||packed.includes(compact(term)));
    })})).filter(c=>c.links.length);
  }
  return {types,normalize,validate,filter};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WorkLinks;

if(typeof document!=='undefined'){
  const el=id=>document.getElementById(id);
  const ui={input:el('searchInput'),clear:el('clearSearch'),title:el('resultsTitle'),count:el('totalCount'),grid:el('categoryGrid'),message:el('message')};
  const state={categories:[],query:''};
  const number=new Intl.NumberFormat('th-TH');
  function node(tag,cls,text){
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!==undefined)n.textContent=text;
    return n;
  }
  function icon(name){
    const n=node('span','material-symbols-outlined',name);
    n.setAttribute('aria-hidden','true');
    return n;
  }
  function setMessage(title,description=''){
    ui.message.replaceChildren();
    ui.message.hidden=!title;
    if(title)ui.message.append(node('strong','',title),document.createTextNode(description));
  }
  function linkRow(link){
    const li=node('li');
    const a=node('a','work-link');
    a.id=link.id;
    a.href=link.url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    const type=WorkLinks.types[link.type];
    const symbol=node('span','link-type '+link.type);
    symbol.title=type.label;
    symbol.append(icon(type.icon));
    const title=node('span','link-title',link.title);
    title.append(node('span','sr-only',' ('+type.label+' · เปิดแท็บใหม่)'));
    const external=icon('open_in_new');
    external.classList.add('external-icon');
    a.append(symbol,title,external);
    li.append(a);
    return li;
  }
  function categoryCard(category){
    const section=node('section','link-card');
    section.id=category.id;
    const header=node('div','card-header');
    const symbol=node('span','card-icon');
    symbol.append(icon(category.icon??'folder_open'));
    const text=node('div','card-text');
    const heading=node('h3','card-title',category.title);
    heading.id=category.id+'-title';
    section.setAttribute('aria-labelledby',heading.id);
    text.append(heading,node('p','card-description',category.description));
    const count=node('span','card-count',number.format(category.links.length)+' ลิงก์');
    header.append(symbol,text,count);
    const list=node('ul','link-list');
    for(const link of category.links)list.append(linkRow(link));
    section.append(header,list);
    return section;
  }
  function render(){
    const searching=Boolean(WorkLinks.normalize(state.query));
    const categories=WorkLinks.filter(state.categories,state.query);
    const count=categories.reduce((sum,c)=>sum+c.links.length,0);
    ui.title.textContent=searching?'ผลการค้นหา':'หมวดหมู่ลิงก์';
    ui.count.textContent=number.format(categories.length)+' หมวดหมู่ · '+number.format(count)+' ลิงก์';
    ui.clear.hidden=!state.query;
    const fragment=document.createDocumentFragment();
    for(const c of categories)fragment.append(categoryCard(c));
    ui.grid.replaceChildren(fragment);
    if(categories.length)setMessage('');
    else setMessage('ไม่พบลิงก์ที่ตรงกับคำค้นหา','ลองใช้ชื่อระบบ หมวดหมู่ หรือคำค้นที่สั้นลง');
  }
  function updateQuery(){state.query=ui.input.value;render();}
  ui.input.addEventListener('input',updateQuery);
  ui.input.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.input.value){ui.input.value='';updateQuery();}});
  ui.clear.addEventListener('click',()=>{ui.input.value='';updateQuery();ui.input.focus();});
  async function initialize(){
    try{
      const response=await fetch('links-data.json');
      if(!response.ok)throw new Error('โหลดข้อมูลไม่สำเร็จ');
      state.categories=WorkLinks.validate(await response.json());
      ui.input.disabled=false;
      render();
    }catch(error){
      ui.title.textContent='ไม่สามารถโหลดข้อมูล';
      setMessage('ไม่สามารถโหลดรายการลิงก์ได้',location.protocol==='file:'?'กรุณาเปิดผ่าน Local Server หรือ GitHub Pages แทนการดับเบิลคลิกไฟล์ HTML':'ตรวจสอบว่า links-data.json อยู่ในโฟลเดอร์เดียวกับ index.html แล้วลองรีเฟรชหน้าเว็บ');
      console.error('Work Links initialization:',error);
    }finally{ui.grid.setAttribute('aria-busy','false');}
  }
  initialize();
}
