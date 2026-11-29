let palTab = 'items', palKind = '', slotZoneFilter = '';
const PAL_KINDS = [['', 'Все'], ['weapon', 'Оружие'], ['armor', 'Броня'], ['mod', 'Моды'], ['suit', 'Костюмы'], ['implant', 'Импланты'], ['cyberlimb', 'Кибер'], ['gear', 'Прочее']];
function palList() {
  const q = palQ.toLowerCase();
  if (palTab === 'kw') return pack.keywords.filter(k => !q || (k.name + ' ' + (k.aliases || []).join(' ')).toLowerCase().includes(q));
  if (palTab === 'ab') return alive().filter(o => o.type === 'ability' && (!q || o.name.toLowerCase().includes(q)));
  return alive().filter(o => (o.type === 'weapon' || o.type === 'item'))
    .filter(o => !q || o.name.toLowerCase().includes(q))
    .filter(o => {
      if (!palKind) return true;
      const k = Core.itemKind(o);
      if (palKind === 'mod') return Core.MOD_KINDS.includes(k);
      if (palKind === 'implant') return k === 'implant';
      return k === palKind;
    });
}
function paletteHtml() {
  const list = palList();
  if (palTab === 'kw') return list.map(k => `<div class="pal-item kw-item" draggable="true" data-palkw="${esc(k.name)}" title="${esc(Core.subX(k.text, k.params?.length ? 'X' : ''))}">
    <span class="badge ability">KW</span><span class="nm">${esc(k.name)}</span><button class="sm" data-plateadd="kw:${esc(k.name)}" title="Добавить на табличку куклы">→</button></div>`).join('') || '<div class="empty">Пусто</div>';
  if (palTab === 'ab') return list.map(o => `<div class="pal-item ab-item" draggable="true" data-palab="${o.id}" title="${esc(o.text)}">
    <span class="badge ability">СП</span><span class="nm">${esc(o.name)}</span><button class="sm" data-plateadd="ab:${o.id}" title="Добавить на табличку куклы">→</button></div>`).join('') || '<div class="empty">Пусто</div>';
  return list.map(o => {
    const k = Core.itemKind(o);
    const tag = o.type === 'weapon' ? 'ОР' : ({ armor: 'БР', suit: 'КО', cyberlimb: 'КБ', implant: 'ИМ', gear: 'СН', weaponmod: 'МО', armormod: 'МБ', suitmod: 'МК' })[k] || 'ПР';
    return `<div class="pal-item ${selPalItem === o.id ? 'sel' : ''} k-${k}" draggable="true" data-pal="${o.id}" title="${esc(Core.itemKindLabel(o))}${o.twoHanded ? ' · двуручное' : ''}${o.text ? ' — ' + esc(o.text) : ''}">
      <span class="badge ${o.type}">${tag}</span><span class="nm">${esc(o.name)}</span><span class="mut">${o.points || 0}</span></div>`;
  }).join('') || '<div class="empty">Ничего не найдено</div>';
}
/* ---------- манекен: зоны попадания и их броня ---------- */
const ZONE_COLOR = v => !(v > 0) ? '#3a2129' : v < 5 ? '#5d4526' : v < 8 ? '#2f5d3a' : v < 10 ? '#2b6b7a' : '#3f6fbf';
function mannequinHtml(ch, calc) {
  const a = calc.armor || {};
  const val = id => { const x = a[id]; return x && typeof x.value === 'number' ? x.value : 0; };
  const txt = id => { const x = a[id]; return !x || !(x.value > 0) ? '—' : Core.valueText(x.value); };
  const faces = id => (a[id]?.faces || []).join(',');
  const pct = id => { const c = a[id]?.chance; return c == null ? '' : Math.round(c * 100) + '%'; };
  const reg = (id, shape) => `<g class="mq-zone${slotZoneFilter === id ? ' on' : ''}" data-zone="${id}" fill="${ZONE_COLOR(val(id))}"><title>${esc(a[id]?.label || id)}: броня ${txt(id)} · D8 ${faces(id)} · игнор ${pct(id)}</title>${shape}</g>`;
  const svg = `<svg viewBox="0 0 110 168" class="mannequin" role="img" aria-label="Зоны попадания">
    ${reg('head', '<circle cx="55" cy="18" r="14"/><text x="55" y="23">' + txt('head') + '</text>')}
    ${reg('torso', '<rect x="36" y="35" width="38" height="52" rx="7"/><text x="55" y="66">' + txt('torso') + '</text>')}
    ${reg('arms', '<rect x="14" y="38" width="17" height="52" rx="8"/><rect x="79" y="38" width="17" height="52" rx="8"/><text x="22" y="69">' + txt('arms') + '</text><text x="88" y="69">' + txt('arms') + '</text>')}
    ${reg('legs', '<rect x="38" y="92" width="15" height="62" rx="7"/><rect x="57" y="92" width="15" height="62" rx="7"/><text x="45" y="128">' + txt('legs') + '</text><text x="64" y="128">' + txt('legs') + '</text>')}
  </svg>`;
  const rows = Core.HIT_ZONES.map(([id, label]) => `<button class="zone-row${slotZoneFilter === id ? ' on' : ''}" data-zone="${id}" title="Показать слоты зоны">
    <span class="zdot" style="background:${ZONE_COLOR(val(id))}"></span><span class="zl">${esc(a[id]?.label || label)}</span>
    <span class="mut mono">D8 ${esc(faces(id))}</span><b class="mono">${esc(txt(id))}</b><span class="mut">${esc(pct(id))}</span></button>`).join('');
  return `<div class="manneq"><div>${svg}</div><div class="zlist">${rows}
    <div class="mut" style="font-size:10px;margin-top:4px">Броня = порог 2D6 · % — шанс игнорировать попадание${slotZoneFilter ? ' · <button class="kw" data-zone="">сбросить фильтр</button>' : ''}</div></div></div>`;
}
/* ---------- DOLL-11: табличка свойств куклы ---------- */
function traitsPlateHtml(ch, di) {
  const d = ch.dolls[di]; if (!d) return '';
  const traits = d.traits || [];
  const chips = traits.map((t, i) => t.kind === 'kw'
    ? `<span class="chip" data-kw="${esc(t.name)}" data-param="${esc(t.param ?? '')}">${esc(t.name)}${t.param ? ' (' + esc(t.param) + ')' : ''} <span class="x" data-traitrm="${i}">✕</span></span>`
    : `<span class="chip ab-chip" data-obj="${esc(t.id)}">${esc(byId(t.id)?.name || 'потеряно')} <span class="x" data-traitrm="${i}">✕</span></span>`).join('');
  return `<div class="plate" id="traits-plate">
    <div class="plate-head">Табличка свойств куклы <button class="sm" id="trait-add">+ свойство</button></div>
    <div class="plate-body">${chips || '<span class="mut" style="font-size:11px">Перетащите сюда кейворд или спецправило из палитры (вкладки «Кейворды» / «Правила»).</span>'}</div>
  </div>`;
}
function renderChar(m) {
  if (!pack.characters.length) { m.innerHTML = '<h2>Персонаж</h2><div class="empty">Нет персонажей. <button class="pri" id="ch-new0">Создать</button></div>'; $('#ch-new0').onclick = newChar; return; }
  if (!curCharId || !pack.characters.find(c => c.id === curCharId)) curCharId = pack.characters[0].id;
  const ch = pack.characters.find(c => c.id === curCharId);
  if (curDoll >= ch.dolls.length) curDoll = 0;
  const calc = Core.computeCharacter(pack, ch);
  const suit = calc.suit;
  m.innerHTML = `
  <div class="toolbar">
    <h2 style="margin:0">Персонаж</h2>
    <select id="ch-sel">${pack.characters.map(c => `<option value="${c.id}" ${c.id === ch.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <input id="ch-name" value="${esc(ch.name)}" style="width:150px">
    <select id="ch-profile">${alive().filter(o => o.type === 'profile').map(o => `<option value="${o.id}" ${o.id === ch.profileId ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>
    <button class="sm" id="ch-new">+ Новый</button>
    <button class="sm danger" id="ch-del">✕ Удалить</button>
    <span class="hspace"></span>
    <button class="sm" id="ch-hitsim">🎲 Попадание</button>
    <button class="sm" id="ch-exp-json">JSON</button>
    <button class="sm" id="ch-exp-png">PNG</button>
  </div>
  ${calc.warnings.length ? calc.warnings.map(w => `<div class="warnbox">⚠ ${esc(w)}</div>`).join('') : ''}
  ${suit ? `<div class="suitbar">🛡 Костюм: <b>${esc(suit.obj.name)}</b> <span class="mut">${esc(Core.pathLabel(pack, suit.path))}</span>
    ${(suit.obj.suppressKinds || []).length ? `<span class="mut">· не учитывается: ${esc(suit.obj.suppressKinds.map(k => Core.KIND_RU[k] || k).join(', '))}</span>` : ''}
    ${(suit.obj.forbidKinds || []).length ? `<span class="bad">· запрещено: ${esc(suit.obj.forbidKinds.map(k => Core.KIND_RU[k] || k).join(', '))}</span>` : ''}
    <button class="sm" data-obj="${suit.obj.id}">карточка</button></div>` : ''}
  <div class="charlay">
    <div class="card">
      <h3 style="margin-top:0">Куклы-инвентари</h3>
      <div class="tabs">${ch.dolls.map((d, i) => { const t = pack.dolls.find(x => x.id === d.dollId); return `<button data-doll="${i}" class="${i === curDoll ? 'on' : ''}">${esc(t ? t.name : d.dollId)}</button>`; }).join('')}
        <select id="doll-add"><option value="">+ кукла…</option>${pack.dolls.filter(t => !ch.dolls.some(d => d.dollId === t.id)).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select>
        ${ch.dolls.length > 1 ? `<button class="sm danger" id="doll-rm" title="Убрать куклу у персонажа">✕ кукла</button>` : ''}</div>
      ${mannequinHtml(ch, calc)}
      <div id="slots">${renderSlots(ch, curDoll, calc)}</div>
      ${traitsPlateHtml(ch, curDoll)}
    </div>
    <div class="card">
      <h3 style="margin-top:0">Палитра</h3>
      <div class="tabs" id="pal-tabs">
        <button data-paltab="items" class="${palTab === 'items' ? 'on' : ''}">Предметы</button>
        <button data-paltab="kw" class="${palTab === 'kw' ? 'on' : ''}">Кейворды</button>
        <button data-paltab="ab" class="${palTab === 'ab' ? 'on' : ''}">Правила</button>
      </div>
      <div class="hintbox">${palTab === 'items' ? 'Перетащите в слот или кликните предмет, затем слот.' : 'Перетащите на табличку свойств куклы (или нажмите →).'}</div>
      <input id="pal-q" placeholder="Фильтр…" value="${esc(palQ)}" style="width:100%;margin-bottom:6px">
      ${palTab === 'items' ? `<div class="kindchips">${PAL_KINDS.map(([k, l]) => `<button class="sm${palKind === k ? ' on' : ''}" data-palkind="${k}">${l}</button>`).join('')}</div>` : ''}
      <div id="pal">${paletteHtml()}</div>
    </div>
    <div class="card sheetcol" id="sheet">${renderSheet(ch, calc)}</div>
  </div>`;
  $('#ch-sel').onchange = e => { curCharId = e.target.value; curDoll = 0; slotZoneFilter = ''; render(); };
  $('#ch-name').onchange = e => commit('Имя персонажа', () => ch.name = e.target.value);
  $('#ch-profile').onchange = e => commit('Профиль персонажа', () => ch.profileId = e.target.value);
  $('#ch-new').onclick = newChar;
  $('#ch-del').onclick = () => { if (!confirm('Удалить персонажа «' + ch.name + '»?')) return; commit('Удаление персонажа', () => { pack.characters = pack.characters.filter(c => c.id !== ch.id); pack.roster.charIds = pack.roster.charIds.filter(id => id !== ch.id); curCharId = null; }); };
  $('#ch-hitsim').onclick = () => openHitSim(ch);
  $('#ch-exp-json').onclick = () => download(safeName(ch.name) + '.json', JSON.stringify({ kind: 'character', character: ch, objects: referencedObjects(ch), schemaVersion: pack.schemaVersion }, null, 2));
  $('#ch-exp-png').onclick = () => exportPNG(ch, calc);
  $('#doll-add').onchange = e => { const t = pack.dolls.find(x => x.id === e.target.value); if (t) commit('Добавлена кукла ' + t.name, () => { ch.dolls.push(Core.instDoll(t.id, t)); curDoll = ch.dolls.length - 1; }); };
  const drm = $('#doll-rm'); if (drm) drm.onclick = () => {
    const d = ch.dolls[curDoll]; const t = pack.dolls.find(x => x.id === d.dollId);
    const n = d.slots.reduce((s, x) => s + Core.countItems(x), 0);
    if (!confirm('Убрать куклу «' + (t ? t.name : d.dollId) + '»?' + (n ? ' Снимется предметов: ' + n + '.' : ''))) return;
    commit('Убрана кукла', () => { ch.dolls.splice(curDoll, 1); curDoll = 0; });
  };
  $('#pal-q').oninput = e => { palQ = e.target.value; $('#pal').innerHTML = paletteHtml(); bindCharEvents(ch); };
  $('#trait-add').onclick = () => traitPicker(ch);
  $('#sheet-layout').onclick = () => layoutForm(ch);
  bindCharEvents(ch);
  scheduleFit();
}
function newChar() {
  const name = prompt('Имя персонажа:', 'Новый рекрут'); if (!name) return;
  const prof = alive().find(o => o.type === 'profile');
  commit('Новый персонаж', () => {
    const tpl = pack.dolls.filter(t => t.kind === 'body' || t.kind === 'suit');
    const use = tpl.length ? tpl : pack.dolls.slice(0, 1);
    const ch = { id: Core.uid(), name, profileId: prof?.id, dolls: use.map(t => Core.instDoll(t.id, t)) };
    pack.characters.push(ch); curCharId = ch.id; curDoll = 0;
  });
}
function renderSlots(ch, di, calc) {
  const d = ch.dolls[di]; if (!d) return '';
  const sup = {}; for (const e of (calc?.equipment || [])) if (e.suppressed) sup[e.path] = true;
  const zLabel = Object.fromEntries(Core.HIT_ZONES);
  const draw = (node, path, depth) => {
    const obj = node.item ? byId(node.item.itemId) : null;
    const ghost = node.item?.ghost;
    const hz = node.hitZone || Core.guessZone(node.id);
    let compat = '';
    if (selPalItem) { const v = Core.canEquip(pack, ch, di, path, byId(selPalItem)); compat = v.ok ? ' compat' : ' reject'; }
    const dim = slotZoneFilter && hz !== slotZoneFilter ? ' dim' : '';
    const dead = sup[path] && !ghost;
    return `<div class="slot${depth ? ' child' : ''}${compat}${ghost ? ' blocked' : ''}${dim}${dead ? ' suppressed' : ''}" data-slot="${esc(path)}" title="${selPalItem ? esc(Core.canEquip(pack, ch, di, path, byId(selPalItem)).why || 'Совместимо') : esc(node.label || node.id)}">
      <div class="sl-label">${esc(node.label || node.id)} <span class="mut mono">${esc(path)}</span>${hz ? `<span class="zbadge z-${hz}" title="Зона попадания">${esc(zLabel[hz] || hz)}</span>` : ''}</div>
      ${ghost ? `<div class="mut" style="font-size:11px">занято двуручным: ${esc(obj?.name || '')} (${esc(ghost)}) <button class="sm" data-unequip="${esc(path)}">снять</button></div>`
        : obj ? `<div class="eqitem"><span class="badge ${obj.type}">${esc(Core.itemKindLabel(obj))}</span><span class="nm" data-obj="${obj.id}">${esc(obj.name)}</span>${dead ? '<span class="badge warn" title="Костюм перекрывает эту броню">не учтено</span>' : ''}<span class="mut">${obj.points || 0}</span><button class="sm danger" data-unequip="${esc(path)}">✕</button></div>`
        : `<div class="mut" style="font-size:11px">пусто · принимает: ${esc((node.accepts || []).join(', ') || 'всё')}</div>`}
    </div>${(node.children || []).map(c => draw(c, path + '.' + c.id, depth + 1)).join('')}`;
  };
  return d.slots.map(s => draw(s, s.id, 0)).join('');
}
function bindCharEvents(ch) {
  document.querySelectorAll('[data-doll]').forEach(b => b.onclick = () => { curDoll = +b.dataset.doll; slotZoneFilter = ''; render(); });
  document.querySelectorAll('[data-paltab]').forEach(b => b.onclick = () => { palTab = b.dataset.paltab; selPalItem = null; render(); });
  document.querySelectorAll('[data-palkind]').forEach(b => b.onclick = () => { palKind = b.dataset.palkind; render(); });
  document.querySelectorAll('[data-zone]').forEach(el => el.onclick = e => { e.stopPropagation(); slotZoneFilter = slotZoneFilter === el.dataset.zone ? '' : el.dataset.zone; render(); });
  document.querySelectorAll('[data-pal]').forEach(el => {
    el.ondragstart = e => { e.dataTransfer.setData('text/plain', 'item:' + el.dataset.pal); selPalItem = el.dataset.pal; highlightSlots(ch); };
    el.ondragend = () => { selPalItem = null; render(); };
    el.onclick = () => { selPalItem = selPalItem === el.dataset.pal ? null : el.dataset.pal; render(); };
  });
  document.querySelectorAll('[data-palkw]').forEach(el => {
    el.ondragstart = e => e.dataTransfer.setData('text/plain', 'kw:' + el.dataset.palkw);
    el.onclick = e => { if (e.target.closest('button')) return; openKw(el.dataset.palkw, '', e.clientX, e.clientY); };
  });
  document.querySelectorAll('[data-palab]').forEach(el => {
    el.ondragstart = e => e.dataTransfer.setData('text/plain', 'ab:' + el.dataset.palab);
    el.onclick = e => { if (e.target.closest('button')) return; openObjCard(el.dataset.palab, e.clientX, e.clientY); };
  });
  document.querySelectorAll('[data-slot]').forEach(el => {
    const path = el.dataset.slot;
    el.ondragover = e => { e.preventDefault(); el.classList.add('dragover'); };
    el.ondragleave = () => el.classList.remove('dragover');
    el.ondrop = e => {
      e.preventDefault(); el.classList.remove('dragover');
      const raw = e.dataTransfer.getData('text/plain') || (selPalItem ? 'item:' + selPalItem : '');
      selPalItem = null;
      if (!raw.startsWith('item:')) { toast('Слот принимает предметы; кейворды и правила — на табличку свойств', true); render(); return; }
      tryEquip(ch, curDoll, path, raw.slice(5));
    };
    el.onclick = e => {
      if (e.target.closest('button') || e.target.closest('[data-obj]')) return;
      if (selPalItem) { const id = selPalItem; selPalItem = null; tryEquip(ch, curDoll, path, id); }
    };
  });
  const plate = document.querySelector('#traits-plate');
  if (plate) {
    plate.ondragover = e => { e.preventDefault(); plate.classList.add('dragover'); };
    plate.ondragleave = () => plate.classList.remove('dragover');
    plate.ondrop = e => { e.preventDefault(); plate.classList.remove('dragover'); addTrait(ch, curDoll, e.dataTransfer.getData('text/plain')); };
  }
  document.querySelectorAll('[data-traitrm]').forEach(x => x.onclick = e => {
    e.stopPropagation(); const i = +x.dataset.traitrm;
    commit('Свойство убрано', () => ch.dolls[curDoll].traits.splice(i, 1));
  });
  document.querySelectorAll('[data-unequip]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const path = b.dataset.unequip;
    const { node } = Core.findSlot(ch.dolls[curDoll], path);
    const n = Core.countItems(node);
    if (n > 1 && !confirm('Снятие удалит вложенные предметы (' + (n - 1) + ' шт). Продолжить?')) return;
    commit('Снято ' + path, () => Core.unequip(ch, curDoll, path));
  });
}
function addTrait(ch, di, raw) {
  const d = ch.dolls[di]; if (!d || !raw) return;
  d.traits = d.traits || [];
  if (raw.startsWith('kw:')) {
    const [name, param] = raw.slice(3).split('::');
    if (d.traits.some(t => t.kind === 'kw' && t.name === name && (t.param || '') === (param || ''))) return toast('Уже на табличке: ' + name);
    commit('Свойство: ' + name, () => d.traits.push({ kind: 'kw', name, param: param || undefined }));
    toast(name + ' → табличка куклы');
  } else if (raw.startsWith('ab:')) {
    const id = raw.slice(3); const o = byId(id); if (!o) return;
    if (d.traits.some(t => t.kind === 'ability' && t.id === id)) return toast('Уже на табличке: ' + o.name);
    commit('Правило: ' + o.name, () => d.traits.push({ kind: 'ability', id }));
    toast(o.name + ' → табличка куклы');
  } else toast('На табличку можно класть только кейворды и правила', true);
}
function traitPicker(ch) {
  const rows = [
    '<h4>Кейворды</h4>',
    ...pack.keywords.map(k => `<div class="searchres" data-pick="kw:${esc(k.name)}"><span class="badge ability">KW</span>${esc(k.name)}</div>`),
    '<h4 style="margin-top:8px">Спецправила</h4>',
    ...alive().filter(o => o.type === 'ability').map(o => `<div class="searchres" data-pick="ab:${o.id}"><span class="badge ability">СП</span>${esc(o.name)}</div>`)
  ].join('');
  const w = WM.open('traitpick', 'Свойство куклы', `<input id="tp-q" placeholder="Фильтр…" style="width:100%"><div id="tp-list" style="max-height:50vh;overflow:auto;margin-top:6px">${rows}</div>`, { width: 420 });
  const bind = () => w.body.querySelectorAll('[data-pick]').forEach(el => {
    el.style.display = el.textContent.toLowerCase().includes((w.body.querySelector('#tp-q').value || '').toLowerCase()) ? '' : 'none';
    el.onclick = () => { addTrait(ch, curDoll, el.dataset.pick); WM.close('traitpick'); };
  });
  w.body.querySelector('#tp-q').oninput = bind; bind();
}
function highlightSlots(ch) {
  document.querySelectorAll('[data-slot]').forEach(el => {
    const v = Core.canEquip(pack, ch, curDoll, el.dataset.slot, byId(selPalItem));
    el.classList.toggle('compat', v.ok); el.classList.toggle('reject', !v.ok); el.title = v.ok ? 'Совместимо' : v.why;
  });
}
function tryEquip(ch, di, path, objId) {
  const obj = byId(objId); if (!obj) return;
  const v = Core.canEquip(pack, ch, di, path, obj);
  if (!v.ok) { toast('Нельзя надеть: ' + v.why, true); render(); return; }
  commit('Надето ' + obj.name, () => Core.equip(pack, ch, di, path, obj));
  toast(obj.name + ' → ' + Core.pathLabel(pack, path));
}
/* ---------- HIT: симулятор попадания ---------- */
function openHitSim(ch) {
  const calc = Core.computeCharacter(pack, ch);
  const R = pack.rules.hitLoc;
  const key = 'hitsim';
  const table = Object.values(calc.armor).map(a => `<tr><td>${esc(a.label)}</td><td class="mono">${esc(a.faces.join(','))}</td>
    <td class="mono">${a.value > 0 ? esc(Core.valueText(a.value)) : '<span class="mut">нет брони</span>'}</td>
    <td class="mono">${a.chance == null ? '—' : Math.round(a.chance * 100) + '%'}</td>
    <td><button class="sm" data-armortrace="${esc(a.id)}">трасса</button></td></tr>`).join('');
  const html = `<div class="hintbox">Попадание → <b>D${R.die}</b> определяет участок → бросок <b>${esc(R.armorDice)}</b> ≥ брони участка = попадание проигнорировано.</div>
    <table><tr><th>Участок</th><th>D${R.die}</th><th>Броня</th><th>Игнор</th><th></th></tr>${table}</table>
    <div class="frow" style="margin-top:8px"><button class="pri sm" id="hs-one">🎲 Одно попадание</button><button class="sm" id="hs-volley">🎲 Залп ×10</button><button class="sm" id="hs-clear">Очистить</button></div>
    <div id="hs-log"></div>`;
  const w = WM.open(key, 'Симулятор попадания — ' + ch.name, html, { width: 460 });
  const log = w.body.querySelector('#hs-log');
  const line = h => { const div = document.createElement('div'); div.className = 'hs-line'; div.innerHTML = h; log.prepend(div); while (log.children.length > 60) log.lastChild.remove(); };
  const one = () => {
    const r = Core.rollHit(pack, Core.computeCharacter(pack, ch));
    const zl = r.zone ? r.zone.label : 'мимо зон';
    const res = !r.hasArmor ? '<span class="bad">брони нет — попадание проходит</span>'
      : r.ignored ? `<span class="ok">броня держит (${r.roll.total} ≥ ${r.need})</span>`
      : `<span class="bad">пробито (${r.roll.total} &lt; ${r.need})</span>`;
    line(`<b>D${R.die}=${r.face}</b> → ${esc(zl)} · ${esc(R.armorDice)}=<b>${esc(r.roll.total)}</b> · ${res}`);
    return r;
  };
  w.body.querySelector('#hs-one').onclick = one;
  w.body.querySelector('#hs-volley').onclick = () => {
    let ign = 0, hit = 0, noarm = 0; const byZone = {};
    for (let i = 0; i < 10; i++) { const r = one(); if (!r.hasArmor) noarm++; else if (r.ignored) ign++; else hit++; const z = r.zone?.label || '—'; byZone[z] = (byZone[z] || 0) + 1; }
    line(`<b class="acc">Залп ×10:</b>.ignore ${ign} · пробито ${hit} · без брони ${noarm} · ${Object.entries(byZone).map(([k, v]) => esc(k) + ' ' + v).join(', ')}`);
  };
  w.body.querySelector('#hs-clear').onclick = () => log.innerHTML = '';
}
