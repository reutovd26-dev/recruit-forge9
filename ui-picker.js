function openSlotPicker(ch, di, path) {
  const d=ch.dolls[di],found=Core.findSlot(d,path),node=found.node;if(!node)return;
  if(node.item?.ghost){const gd=node.item.ghostDoll??di,src=Core.findSlot(ch.dolls[gd],node.item.ghost),o=src.node?.item?byId(src.node.item.itemId):null;if(o)openObjCard(o.id,undefined,undefined,{ch,di:gd,path:node.item.ghost,replace:true});return;}
  const replace=!!node.item,key='slot:'+ch.id+':'+di+':'+path;
  const defaults={q:'',cat:'',folder:'',kw:'',grip:'',compat:true,sort:'name',group:'category',density:'comfortable'};
  const p=pickerPrefs;
  const probe=()=>{const pr=Core.clone(ch);if(replace)Core.unequip(pr,di,path);return pr;};
  const title=(replace?'Заменить: ':'Выбор: ')+(node.label||node.id);
  const w=WM.open(key,title,`<div class="hintbox"><b>${esc(node.label||node.id)}</b> · ${esc(Core.pathLabel(pack,path))}<br>Принимает: ${esc((node.accepts||[]).join(', ')||'всё')}.${Core.isAuxSlot(node)?' <b class="acc">Вспомогательный слот: не считается рукой для двуручного оружия.</b>':''}</div>${catalogControls(p,{compat:true,grip:true})}<div class="catalog-result-line"><span id="pick-count"></span><span class="mut">Выбор строки — предпросмотр, установка — кнопкой справа</span></div><div class="picker-layout ${p.density==='compact'?'compact':''}"><div class="picker-list" id="pick-list"></div><div class="picker-preview" id="pick-preview"></div></div>`,{width:980});
  const root=w.body,q=s=>root.querySelector(s);let selected=replace?node.item.itemId:null;
  const preview=()=>{
    const o=byId(selected);if(!o){q('#pick-preview').innerHTML='<div class="empty">Выберите предмет, чтобы увидеть эффекты и новые слоты.</div>';return;}
    const v=Core.canEquip(pack,probe(),di,path,o);
    q('#pick-preview').innerHTML=`<h4>${esc(o.name)} ${gripBadge(o)}</h4><div class="mut">${esc(Core.itemKindLabel(o))} · ${esc(o.folder||'Без папки')} · ${o.points||0} очк.</div><p>${linkText(o.text||'')}</p>${itemKws(o).length?`<div>${itemKws(o).map(kwChip).join('')}</div>`:''}${staticEffectsHtml(o)}${v.ok?previewContextHtml(o,ch,di,path,replace):`<div class="warnbox">${esc(v.why)}</div>`}<div class="picker-install"><button class="pri sm" id="pick-equip" ${v.ok?'':'disabled'}>${replace?'Заменить предмет':'Установить предмет'}</button></div>`;
    q('#pick-equip').onclick=()=>doPick(selected);
  };
  const draw=()=>{
    const list=filterCatalog(alive().filter(o=>o.type==='weapon'||o.type==='item'),p).map(o=>({o,v:Core.canEquip(pack,probe(),di,path,o)}));
    const visible=p.compat?list.filter(x=>x.v.ok||(replace&&x.o.id===node.item.itemId)):list;
    q('#pick-count').textContent=`Показано ${visible.length} из ${list.length} · совместимых ${list.filter(x=>x.v.ok).length}`;
    root.querySelector('.picker-layout').classList.toggle('compact',p.density==='compact');
    if(selected&&!visible.some(x=>x.o.id===selected))selected=null;
    if(!selected&&visible.length)selected=visible[0].o.id;
    q('#pick-list').innerHTML=visible.length?catalogGroups(visible.map(x=>x.o),p).map(([name,items])=>`<details class="catalog-group" open><summary>${esc(name)} <span>${items.length}</span></summary>${items.map(o=>{const v=visible.find(x=>x.o.id===o).v;return `<div class="pick-row ${selected===o.id?'sel':''} ${v.ok?'':'bad'}" tabindex="0" role="button" aria-pressed="${selected===o.id}" data-pick="${esc(o.id)}"><span class="badge ${o.type}">${o.type==='weapon'?'ОР':esc((o.itemKind||'PR').slice(0,4).toUpperCase())}</span><span><span class="nm">${esc(o.name)} ${gripBadge(o)}</span><span class="sub">${esc(Core.itemKindLabel(o))} · ${esc(o.folder||'Без папки')} · ${o.points||0} очк.${(o.grantsSlots||[]).length?' · слотов: '+o.grantsSlots.reduce((a,g)=>a+(g.capacity||1),0):''}</span></span><span class="${v.ok?'ok':'bad'}" title="${esc(v.ok?'Совместимо':v.why)}">${v.ok?'✓':'✕'}</span>${v.ok?'':`<span class="why">${esc(v.why)}</span>`}</div>`;}).join('')}</details>`).join(''):'<div class="empty">Нет предметов по фильтрам. Отключите «Только совместимые», чтобы увидеть причины отказа.</div>';
    root.querySelectorAll('[data-pick]').forEach(el=>{el.onclick=()=>{selected=el.dataset.pick;draw();};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};});preview();
  };
  const doPick=id=>{const o=byId(id);if(!o)return;const pr=probe(),v=Core.canEquip(pack,pr,di,path,o);if(!v.ok)return toast(v.why,true);if(replace&&Core.countItems(node)>1&&!confirm('Замена снимет вложенные предметы. Продолжить?'))return;commit((replace?'Замена ':'Надето ')+o.name,()=>{if(replace)Core.unequip(ch,di,path);Core.equip(pack,ch,di,path,o);});WM.close(key);toast(o.name+' → '+Core.pathLabel(pack,path));};
  bindCatalogControls(root,p,draw,defaults);draw();
}
