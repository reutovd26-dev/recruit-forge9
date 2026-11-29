/* ---------- Общие каталоги установки: поиск, категории, фильтры и вид ---------- */
const ABILITY_GROUPS={core:'Основные правила',unit:'Правила модели',aura:'Ауры',army:'Правила армии',weapon:'Правила оружия',defence:'Защита',other:'Прочие'};
const abilityGroupLabel=g=>ABILITY_GROUPS[g]||g||'Без группы';
const normSearch=v=>String(v??'').toLocaleLowerCase('ru').replace(/ё/g,'е');
const itemKws=o=>[...new Map([...(o.keywords||[]),...(o.modes||[]).flatMap(m=>m.keywords||[])].map(k=>[normSearch(k.name)+':'+(k.param??''),k])).values()];
const itemHaystack=o=>normSearch([o.name,o.folder,o.text,Core.itemKindLabel(o),...itemKws(o).flatMap(k=>[k.name,k.param,kwDef(k.name)?.aliases?.join(' ')]),...(o.mods||[]).map(modLabel),...(o.grantsSlots||[]).map(g=>g.label+' '+g.kind+' '+(g.tags||[]).join(' ')),...(o.modes||[]).map(m=>m.name+' '+m.type)].join(' '));
function kwCategory(k){
  if(k.category)return k.category;
  if((k.grants||[]).some(g=>/AR_|INV|stat:T|stat:W/.test(g.target||'')))return 'Защита и выживание';
  if((k.grants||[]).some(g=>/weapon:|roll:hit|roll:wound/.test(g.target||'')))return 'Оружие и атаки';
  if(/серво|кибер|servo|cyber/i.test(k.name))return 'Кибернетика';
  if(/полёт|прыж|движ|fly|move/i.test(k.name))return 'Передвижение';
  return k.params?.length?'Параметрические':'Общие';
}
function catalogControls(p,{compat=false,grip=false,view=true}={}){
  const opt=(v,l,sel)=>`<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(l)}</option>`;
  const cats=[['weapon','Оружие'],...Core.ITEM_KINDS];
  return `<div class="catalog-controls">
    <label class="catalog-search">Поиск<input data-cat-pref="q" type="search" value="${esc(p.q||'')}" placeholder="Название, описание, алиас, мод…" autocomplete="off"></label>
    <label>Категория<select data-cat-pref="cat">${opt('','Все категории',p.cat)}${cats.map(([v,l])=>opt(v,l,p.cat)).join('')}</select></label>
    <label>Папка<select data-cat-pref="folder">${opt('','Все папки',p.folder)}${[...new Set(alive().map(o=>o.folder||'Без папки'))].sort((a,b)=>a.localeCompare(b,'ru')).map(v=>opt(v,v,p.folder)).join('')}</select></label>
    <label>Кейворд<select data-cat-pref="kw">${opt('','Любой',p.kw)}${[...new Set(alive().flatMap(o=>itemKws(o).map(k=>k.name)))].sort((a,b)=>a.localeCompare(b,'ru')).map(v=>opt(v,v,p.kw)).join('')}</select></label>
    ${grip?`<label>Хват<select data-cat-pref="grip">${[['','Любой'],['one','Одноручное'],['two','Двуручное'],['servo','Серво-рука'],['implant','Импланты и апгрейды']].map(([v,l])=>opt(v,l,p.grip)).join('')}</select></label>`:''}
    ${compat?`<label class="catalog-check"><input type="checkbox" data-cat-pref="compat" ${p.compat?'checked':''}> Только совместимые</label>`:''}
  </div>
  ${view?`<details class="catalog-view"><summary>Настройки отображения</summary><div class="catalog-view-row">
    <label>Группировка<select data-cat-pref="group">${[['category','По категориям'],['folder','По папкам'],['none','Без групп']].map(([v,l])=>opt(v,l,p.group)).join('')}</select></label>
    <label>Сортировка<select data-cat-pref="sort">${[['name','По названию'],['points','По очкам'],['category','По категории']].map(([v,l])=>opt(v,l,p.sort)).join('')}</select></label>
    <label>Плотность<select data-cat-pref="density">${[['comfortable','Обычная'],['compact','Компактная']].map(([v,l])=>opt(v,l,p.density)).join('')}</select></label>
    <button type="button" class="sm" data-cat-reset>Сбросить</button>
  </div></details>`:''}`;
}
function filterCatalog(list,p){
  const tokens=normSearch(p.q).split(/\s+/).filter(Boolean);
  let out=list.filter(o=>{
    if(p.cat&&Core.itemKind(o)!==p.cat)return false;
    if(p.folder&&(o.folder||'Без папки')!==p.folder)return false;
    if(p.kw&&!itemKws(o).some(k=>k.name===p.kw))return false;
    if(p.grip==='one'&&(o.type!=='weapon'||o.twoHanded))return false;
    if(p.grip==='two'&&!o.twoHanded)return false;
    if(p.grip==='servo'&&o.gripRole!=='servo')return false;
    if(p.grip==='implant'&&!['implant','cyberlimb','weaponmod','armormod','suitmod'].includes(Core.itemKind(o)))return false;
    const h=itemHaystack(o);return tokens.every(t=>h.includes(t));
  });
  out.sort((a,b)=>p.sort==='points'?(a.points||0)-(b.points||0)||a.name.localeCompare(b.name,'ru'):p.sort==='category'?Core.itemKindLabel(a).localeCompare(Core.itemKindLabel(b),'ru')||a.name.localeCompare(b.name,'ru'):a.name.localeCompare(b.name,'ru'));
  return out;
}
function catalogGroups(list,p){
  if(p.group==='none')return [['Все предметы',list]];
  const key=o=>p.group==='folder'?(o.folder||'Без папки'):Core.itemKindLabel(o);
  return [...new Set(list.map(key))].sort((a,b)=>a.localeCompare(b,'ru')).map(k=>[k,list.filter(o=>key(o)===k)]);
}
function bindCatalogControls(root,p,draw,defaults){
  root.querySelectorAll('[data-cat-pref]').forEach(el=>{
    const update=()=>{const k=el.dataset.catPref;p[k]=el.type==='checkbox'?el.checked:el.value;saveUI();draw();};
    el.addEventListener(el.type==='search'?'input':'change',update);
  });
  const reset=root.querySelector('[data-cat-reset]');if(reset)reset.onclick=()=>{Object.assign(p,defaults);saveUI();root.querySelectorAll('[data-cat-pref]').forEach(el=>{const v=p[el.dataset.catPref];if(el.type==='checkbox')el.checked=!!v;else el.value=v??'';});draw();};
}
function gripBadge(o){
  if(o.gripRole==='servo')return '<span class="zbadge cyber">серво · апгрейд</span>';
  if(o.twoHanded)return '<span class="zbadge two">2 руки</span>';
  if(o.type==='weapon')return '<span class="zbadge hand">1 рука</span>';
  return '';
}
function openTraitPicker(ch,di,initial='kw'){
  let kind=initial,selected=null,query='',cat='',paramOnly=false;
  const w=WM.open('traits:'+ch.id+':'+di,'Свойства куклы',`<div class="hintbox">Выберите свойство слева: справа появятся описание и эффекты. Установка — отдельной кнопкой.</div><div class="trait-catalog-controls"><label>Тип<select id="tp-kind"><option value="kw">Кейворды</option><option value="ability">Спецправила</option></select></label><label class="catalog-search">Поиск<input id="tp-q" type="search" placeholder="Название, алиас, описание…"></label><label>Категория<select id="tp-cat"><option value="">Все категории</option></select></label><label class="catalog-check"><input id="tp-param" type="checkbox"> С параметром X</label></div><div class="picker-layout"><div id="tp-list" class="picker-list"></div><div id="tp-preview" class="picker-preview"></div></div>`,{width:900});
  const root=w.body,q=s=>root.querySelector(s);q('#tp-kind').value=kind;
  const entries=()=>kind==='kw'?pack.keywords.map(k=>({...k,_kind:'kw',_cat:kwCategory(k),_hay:normSearch([k.name,k.text,...(k.aliases||[])].join(' '))})):alive().filter(o=>o.type==='ability').map(a=>({...a,_kind:'ability',_cat:abilityGroupLabel(a.group),_hay:normSearch(a.name+' '+a.text+' '+a.group)}));
  const fillCats=()=>{q('#tp-cat').innerHTML='<option value="">Все категории</option>'+[...new Set(entries().map(x=>x._cat))].sort((a,b)=>a.localeCompare(b,'ru')).map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');cat='';};
  const preview=()=>{
    const x=entries().find(x=>x._kind==='kw'?x.name===selected:x.id===selected);
    if(!x){q('#tp-preview').innerHTML='<div class="empty">Выберите кейворд или правило.</div>';return;}
    const tr=kind==='kw'?{kind:'kw',name:x.name}:{kind:'ability',id:x.id};
    const exists=(ch.dolls[di].traits||[]).some(t=>t.kind===tr.kind&&(tr.kind==='kw'?normSearch(t.name)===normSearch(tr.name)&&String(t.param??'')===String(x._param??''):t.id===tr.id));
    q('#tp-preview').innerHTML=`<h4>${esc(x.name)}</h4><span class="badge ability">${esc(x._cat)}</span><p>${linkText(x.text||'')}</p>${kind==='kw'&&(x.params||[]).length?`<label class="field"><span>Параметр X ${x.params.length?'· варианты: '+esc(x.params.join(', ')):''}</span><input id="tp-value" list="tp-values" value="${esc(x._param||'')}" placeholder="Например, 5"></label><datalist id="tp-values">${x.params.map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`:''}${(x.grants||x.mods||[]).length?`<h4>Эффекты</h4><div class="effect-list">${(x.grants||x.mods).map(g=>`<div>${esc(modLabel(g))}</div>`).join('')}</div>`:''}<button class="pri sm" id="tp-add" ${exists?'disabled':''}>${exists?'Уже на табличке':'+ Добавить на куклу'}</button>`;
    const val=q('#tp-value');if(val)val.oninput=()=>{x._param=val.value;preview();};
    q('#tp-add').onclick=()=>{const tr=kind==='kw'?{kind:'kw',name:x.name,...(x._param?{param:x._param}:{})}:{kind:'ability',id:x.id};addTrait(ch,di,tr);WM.close(w.key);};
  };
  const draw=()=>{
    const tokens=normSearch(query).split(/\s+/).filter(Boolean);
    const list=entries().filter(x=>(!cat||x._cat===cat)&&(!paramOnly||(x.params||[]).length)&&tokens.every(t=>x._hay.includes(t))).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    if(!list.some(x=>(x._kind==='kw'?x.name:x.id)===selected))selected=null;
    q('#tp-list').innerHTML=list.length?catalogGroups(list,{group:'category'}).length? [...new Set(list.map(x=>x._cat))].sort((a,b)=>a.localeCompare(b,'ru')).map(c=>`<details class="catalog-group" open><summary>${esc(c)} <span>${list.filter(x=>x._cat===c).length}</span></summary>${list.filter(x=>x._cat===c).map(x=>`<div class="pick-row ${selected===(x._kind==='kw'?x.name:x.id)?'sel':''}" tabindex="0" role="button" data-trait-pick="${esc(x._kind==='kw'?x.name:x.id)}"><span class="badge ability">${x._kind==='kw'?'KW':'SP'}</span><span><span class="nm">${esc(x.name)}</span><span class="sub">${esc(x._kind==='kw'?(x.aliases||[]).join(', '):abilityGroupLabel(x.group))}</span></span></div>`).join('')}</details>`).join(''):'':'<div class="empty">Ничего не найдено.</div>';
    root.querySelectorAll('[data-trait-pick]').forEach(el=>{el.onclick=()=>{selected=el.dataset.traitPick;draw();};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};});preview();
  };
  q('#tp-kind').onchange=()=>{kind=q('#tp-kind').value;selected=null;fillCats();draw();};q('#tp-q').oninput=()=>{query=q('#tp-q').value;draw();};q('#tp-cat').onchange=()=>{cat=q('#tp-cat').value;draw();};q('#tp-param').onchange=()=>{paramOnly=q('#tp-param').checked;draw();};fillCats();draw();
}
