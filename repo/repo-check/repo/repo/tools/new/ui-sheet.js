/* ---------- SHEET ---------- */
function statSuffix(k, info, def){
  if(def && def.suffix) return String(def.suffix);
  if(info.isNumber && ['WS','BS','INV','Ld'].includes(k) && info.value>0 && info.value<7) return '+';
  return '';
}
function statDisplay(k, info, def){
  if(def && def.zeroText && info.isNumber && info.value === 0) return def.zeroText;
  return info.display + statSuffix(k, info, def);
}
function weaponTableHtml(calc, L){
  if(!calc.weapons.length) return '';
  const labels=Object.fromEntries(Core.WEAPON_COLUMNS);
  const widths={name:22,range:9,type:11,skill:7,hit:8,A:6,S:6,AP:6,D:6,keywords:21};
  const short={range:'Дальн.',type:'Тип',skill:'BS/WS ±',hit:'Попадание'};
  const cols=L.weaponColumns.filter(c=>labels[c]); if(!cols.length) return '';
  const total=cols.reduce((a,c)=>a+(widths[c]||10),0)||1;
  const head=cols.map(c=>`<th>${esc(short[c]||labels[c])}</th>`).join('');
  const rows=calc.weapons.map(w=>w.modes.map(md=>{
    const cells=cols.map(c=>{
      let inner='', cls='';
      if(c==='name'){ inner=`<button class="kw w-name" data-obj="${w.obj.id}">${esc(w.obj.name)}</button>${w.modes.length>1?`<div class="w-sub">${esc(md.name)}</div>`:''}${L.showSources?`<div class="w-sub">${esc(Core.pathLabel(pack,w.path))}</div>`:''}`; }
      else if(c==='keywords'){ inner=md.keywords.map(kwChip).join('')||'<span class="mut">—</span>'; }
      else if(['A','S','AP','D'].includes(c)){ const info=Core.valueInfo(md.stats[c].value); cls='num'; inner=`<button class="kw mono ${info.isDice?'dice-value':''}" data-wtrace="${esc(w.path)}|${esc(md.name)}|${c}" title="Трассировка${info.isDice?' · кубическое значение':''}">${esc(info.display)}</button>`; }
      else if(c==='skill'){ cls='num'; const s=md.skill; const v=typeof s.mod==='number'?s.mod:0;
        inner=`<button class="kw mono ${v<0?'ok':v>0?'bad':'mut'}" data-wskill="${esc(w.path)}|${esc(md.name)}" title="${esc(s.stat)} модели ${esc(Core.valueText(s.base))}${s.eff?'+':''} · модификатор ствола ${esc(s.modText)} → ${s.eff?s.eff+'+':'—'}">${esc(s.modText)}</button>`; }
      else if(c==='hit'){ cls='num'; inner=`<span class="mono" title="${esc(md.skill.stat)} ${esc(Core.valueText(md.skill.base))}${md.skill.eff?'+':''}">${md.skill.eff?esc(md.skill.eff)+'+':'—'}</span>`; }
      else { cls=['range'].includes(c)?'num':''; inner=esc(c==='range'?Core.valueText(md.range):(md.type||'—')); }
      return `<td data-col="${c}" data-label="${esc(short[c]||labels[c])}" class="${cls}">${inner}</td>`;
    }).join('');
    return `<tr>${cells}</tr>`;
  }).join('')).join('');
  return `<div class="table-wrap"><table class="ds-weapons"><colgroup>${cols.map(c=>`<col style="width:${(widths[c]||10)/total*100}%">`).join('')}</colgroup><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function armorSectionHtml(calc){
  const R=calc.hitRules||pack.rules.hitLoc;
  const cells=Object.values(calc.armor||{}).map(a=>{
    const has=a.value>0;
    return `<div class="armor-cell${has?'':' noarmor'}" data-armortrace="${esc(a.id)}" title="Трассировка брони участка">
      <div class="ac-top"><span class="ac-name">${esc(a.label)}</span><span class="mut mono">D${R.die}: ${esc(a.faces.join(','))}</span></div>
      <div class="ac-val mono" style="color:${ZONE_COLOR(has?a.value:0)}">${has?esc(Core.valueText(a.value)):'—'}</div>
      <div class="ac-sub mut">${has?`игнор ${Math.round((a.chance||0)*100)}%`:'брони нет'}</div>
    </div>`;
  }).join('');
  return `<div class="armor-grid">${cells}</div>
    <div class="armor-foot"><span class="mut">Попадание → D${R.die} участок → ${esc(R.armorDice)} ≥ брони = попадание проигнорировано</span>
    <button class="sm" id="sheet-hitsim">🎲 Бросить</button></div>`;
}
const AB_GROUPS={core:'Ядро',faction:'Фракция',unit:'Отряд',aura:'Аура'};
function renderSheet(ch, calc) {
  const prof = byId(ch.profileId);
  const L = Core.effectiveSheetLayout(pack, ch);
  const statHtml = L.statOrder.filter(k=>pack.statDefs[k] && !pack.statDefs[k].group).map(k => {
    const def=pack.statDefs[k], info=Core.valueInfo(calc.stats[k]), base=Core.valueInfo(calc.base[k]);
    const d = info.isNumber && base.isNumber ? Math.round((info.value-base.value)*100)/100 : 0;
    const dir = def.direction === 'lowerBetter' ? -1 : 1;
    const cls = d === 0 ? '' : d * dir > 0 ? ' up' : ' down';
    const display=statDisplay(k,info,def);
    return `<div class="stat${cls}" data-trace="${esc(k)}" title="${esc(def.label||k)}: ${esc(display)} — клик для трассировки"><div class="k">${esc(k)}</div><div class="v ${info.isDice?'dice-value':''}" data-fit>${esc(display)}</div>${L.showDelta && d!==0 ? `<div class="d ${d*dir>0?'ok':'bad'}">${d>0?'+':''}${d}</div>` : ''}</div>`;
  }).join('');
  const rollHtml = Object.entries(calc.rolls).filter(([, r]) => r.value !== 0 || r.trace.length > 1).map(([k, r]) => `<button class="chip" data-roll="${k}">${{ hit: 'Попадание', wound: 'Рана', save: 'Спас' }[k]}: ${r.value > 0 ? '+' : ''}${r.value}</button>`).join('');
  const eq=calc.equipment.filter(e=>!e.ghost);
  const facKw=calc.keywords.filter(k=>k.faction), unitKw=calc.keywords.filter(k=>!k.faction);
  const abHtml=list=>list.map(a=>`<div class="ds-ability"><b class="ab-${esc(a.group||'unit')}">${esc(a.name)}</b>${a.group?` <span class="ab-tag">${esc(AB_GROUPS[a.group]||a.group)}</span>`:''}${L.showSources?` <span class="mut" style="font-size:10px">(${esc(a.source)})</span>`:''}<div>${linkText(a.text)}</div></div>`).join('');
  const sections={
    stats: statHtml?`<div class="statgrid ${L.statColumns?'':'auto-cols'}" style="--stat-cols:${L.statColumns||6}">${statHtml}</div>`:'',
    loadout: prof?.loadout?`<div class="ds-text">${linkText(prof.loadout)}</div>`:'',
    weapons: weaponTableHtml(calc,L),
    armor: armorSectionHtml(calc),
    equipment: eq.length?`<div class="ds-eq">${eq.map(e=>`<div class="ds-eq-row${e.suppressed?' suppressed':''}"><span><button class="kw" data-obj="${e.obj.id}">${esc(e.obj.name)}</button> <span class="mut" style="font-size:10px">${esc(Core.itemKindLabel(e.obj))}</span>${e.suppressed?' <span class="badge warn" title="Костюм перекрывает">не учтено</span>':''}${L.showSources?` <span class="mut">${esc(e.doll)} · ${esc(Core.pathLabel(pack,e.path))}</span>`:''}</span><span class="mono mut">${e.obj.points||0} очк.</span></div>`).join('')}</div>`:'',
    wargearOptions: prof?.wargearOptions?`<div class="ds-text">${linkText(prof.wargearOptions)}</div>`:'',
    abilities: calc.abilities.length?`<div class="ds-abilities">${abHtml(calc.abilities)}</div>`:'',
    upgrades: prof?.upgrades?`<div class="ds-text">${linkText(prof.upgrades)}</div>`:'',
    factionKeywords: facKw.length?`<div>${facKw.map(kwChip).join('')}</div>`:'',
    keywords: unitKw.length?`<div>${unitKw.map(kwChip).join('')}</div>`:'',
    rolls: rollHtml?`<div>${rollHtml}</div>`:''
  };
  const titles=Object.fromEntries(Core.SHEET_SECTIONS);
  const body=L.sections.filter(s=>s.visible && sections[s.id]).map(s=>`<section class="ds-section" data-section="${s.id}">${s.id==='stats'?'':`<h3>${esc(titles[s.id]||s.id)}</h3>`}${sections[s.id]}</section>`).join('');
  return `<div class="ds-toolbar"><button class="sm" id="sheet-layout">⚙ Конструктор карточки</button><span class="mut">Автоподгонка включена · порядок и состав настраиваются</span></div>
  <div class="datasheet ${L.theme==='classic'?'theme-classic':''}" id="datasheet">
    <div class="ds-head"><div class="ds-title" data-fit>${esc(ch.name)}</div><span class="mut">${esc(prof?.name||'—')}${prof?.folder?' · '+esc(prof.folder):''}</span>${calc.suit?`<span class="badge item" title="Активный костюм">🛡 ${esc(calc.suit.obj.name)}</span>`:''}${L.showPoints?`<span class="ds-points">${calc.points} очк.</span>`:''}</div>
    <div class="ds-body">${body||'<div class="mut">Все разделы скрыты — откройте конструктор карточки.</div>'}</div>
  </div>`;
}
