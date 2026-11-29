/* ---------- DOLL: инвентари ---------- */
function instSlot(z) { return { id: z.id, label: z.label, accepts: z.accepts || [], capacity: 1, excludeGroup: z.excludeGroup || '', hitZone: z.hitZone || guessZone(z.id), tags: z.tags || [], item: null, children: [], _def: z.id }; }
// Ёмкость N разворачивается в N параллельных слотов с уникальными id (подсумок ×2 = pouch#1, pouch#2)
function instDoll(dollId, tpl) {
  const slots = []; const used = new Set(tpl.zones.map(z => z.id)); const num = {};
  const nextId = kind => { let n = num[kind] || 1; while (used.has(kind + '#' + n)) n++; num[kind] = n + 1; used.add(kind + '#' + n); return kind + '#' + n; };
  for (const z of tpl.zones) {
    const cap = Math.max(1, Math.min(12, z.capacity ?? 1));
    const m = /^([a-zа-яё]+)#\d+$/i.exec(z.id);
    for (let j = 0; j < cap; j++) {
      const s = instSlot(z);
      if (j > 0) { s.id = m ? nextId(m[1]) : z.id + '-' + (j + 1); s.label = (z.label || z.id) + ' ' + (j + 1); }
      else if (cap > 1) s.label = (z.label || z.id) + ' 1';
      used.add(s.id); slots.push(s);
    }
  }
  return { dollId, slots, traits: [] };
}
function itemKind(o) { return o.type === 'weapon' ? 'weapon' : (o.itemKind || 'gear'); }
function* iterSlots(d) {
  const walk = function* (n, path) { yield { node: n, path }; for (const c of n.children || []) yield* walk(c, path + '.' + c.id); };
  for (const s of d.slots || []) yield* walk(s, s.id);
}
const isArmSlot = n => /^arm#\d+$/i.test(n.id) || (n.tags || []).includes('hand');
// кибер-конечность: замена руки, а не просто имплант
function isCyberLimb(o) {
  if (!o) return false;
  if (o.itemKind === 'cyberlimb') return true;
  return (o.keywords || []).some(k => ['кибер-конечность', 'кибернетическая рука', 'cyberlimb', 'bionic limb'].includes(String(k.name).toLowerCase()));
}
function cyberArms(pack, d) {
  const out = [];
  for (const { node, path } of iterSlots(d)) {
    if (!isArmSlot(node) || !node.item || node.item.ghost) continue;
    const o = pack.objects.find(x => x.id === node.item.itemId && !x.deleted);
    if (isCyberLimb(o)) out.push({ path, node, obj: o });
  }
  return out;
}
function ancestorCyber(pack, d, path) {
  const segs = path.split('.');
  for (let i = segs.length - 1; i > 0; i--) {
    const p = segs.slice(0, i).join('.');
    const { node } = findSlot(d, p);
    if (!node || !node.item || node.item.ghost) continue;
    const o = pack.objects.find(x => x.id === node.item.itemId && !x.deleted);
    if (isCyberLimb(o)) return { path: p, obj: o };
  }
  return null;
}
function twoHandedIn(pack, d) {
  for (const { node, path } of iterSlots(d)) {
    if (!node.item || node.item.ghost) continue;
    const o = pack.objects.find(x => x.id === node.item.itemId && !x.deleted);
    if (o && o.twoHanded) return { path, node, obj: o };
  }
  return null;
}
// DOLL-10: активный костюм персонажа (первый надетый)
function findSuit(pack, ch) {
  for (let i = 0; i < (ch.dolls || []).length; i++) {
    for (const { node, path } of iterSlots(ch.dolls[i])) {
      if (!node.item || node.item.ghost) continue;
      const o = pack.objects.find(x => x.id === node.item.itemId && !x.deleted);
      if (o && itemKind(o) === 'suit') return { obj: o, path, dollIdx: i, node };
    }
  }
  return null;
}
function kindAccepted(node, obj) {
  const acc = node.accepts || [];
  if (!acc.length) return true;
  const kind = itemKind(obj);
  if (acc.includes(kind) || acc.includes(obj.type)) return true;
  if (acc.includes('mod') && MOD_KINDS.includes(kind)) return true;
  return (obj.keywords || []).some(k => acc.includes('kw:' + k.name));
}
// валидация надевания (DOLL-04/05/08/10/12)
function canEquip(pack, ch, dollIdx, slotPath, obj) {
  const d = ch.dolls[dollIdx];
  if (!d) return { ok: false, why: 'Кукла не найдена' };
  const { node, parent } = findSlot(d, slotPath);
  if (!node) return { ok: false, why: 'Слот не найден' };
  if (!obj) return { ok: false, why: 'Предмет не найден' };
  if (node.item && !node.item.ghost) { const o = (pack.objects || []).find(x => x.id === node.item.itemId); return { ok: false, why: 'Слот занят: ' + (o ? o.name : node.item.itemId) }; }
  if (node.item && node.item.ghost) { const o = (pack.objects || []).find(x => x.id === node.item.itemId); return { ok: false, why: 'Занято двуручным: ' + (o ? o.name : node.item.itemId) + ' (' + node.item.ghost + ')' }; }
  const kind = itemKind(obj);
  if (!kindAccepted(node, obj)) return { ok: false, why: 'Слот принимает: ' + node.accepts.join(', ') + '; предмет: ' + (KIND_RU[kind] || kind) };
  if (node.modFor && obj.modFor && obj.modFor !== 'any' && node.modFor !== obj.modFor)
    return { ok: false, why: 'Модификация для «' + (KIND_RU[obj.modFor] || obj.modFor) + '», а слот — для «' + (KIND_RU[node.modFor] || node.modFor) + '»' };
  if (node.excludeGroup) {
    for (const e of iterItems(d)) {
      const eo = e.node.item && !e.node.item.ghost ? pack.objects.find(o => o.id === e.node.item.itemId) : null;
      if (eo && eo.excludeGroup === node.excludeGroup && e.path !== slotPath) return { ok: false, why: 'Группа «' + node.excludeGroup + '» уже занята: ' + eo.name };
    }
  }
  const depth = slotPath.split('.').length;
  if (depth > pack.rules.maxDepth) return { ok: false, why: 'Лимит глубины ' + pack.rules.maxDepth };
  // DOLL-08 цикл: слот, принимающий конкретно этот же предмет (id:/self), запрещён
  if ((obj.grantsSlots || []).some(g => (g.accepts || []).includes('self') || (g.accepts || []).includes('id:' + obj.id)))
    return { ok: false, why: 'Цикл: предмет породил бы слот, принимающий сам себя' };
  const suit = findSuit(pack, ch);
  const profile = pack.objects.find(o => o.id === ch.profileId);
  if (kind === 'suit') {
    if (suit) return { ok: false, why: 'Костюм уже надет: ' + suit.obj.name + ' — снимите его первым' };
    const size = Math.max(1, Math.round(+profile?.size || 1));
    if ((obj.fitsSizes || []).length && !obj.fitsSizes.includes(size))
      return { ok: false, why: 'Не влезает: размер модели ' + size + ', костюм рассчитан на ' + obj.fitsSizes.join('/') };
    for (const { node: n, path } of iterSlots(d)) {
      if (!n.item || n.item.ghost) continue;
      const o = pack.objects.find(x => x.id === n.item.itemId && !x.deleted);
      if (!o) continue;
      if ((obj.forbidKinds || []).includes(itemKind(o))) return { ok: false, why: 'Костюм не налезает поверх «' + o.name + '» — снимите (' + path + ')' };
      const badKw = (obj.forbidKeywords || []).find(k => (o.keywords || []).some(x => x.name === k));
      if (badKw) return { ok: false, why: 'Костюм несовместим с «' + o.name + '» [' + badKw + ']' };
    }
  } else if (suit && !slotPath.startsWith(suit.path + '.') && slotPath !== suit.path) {
    if ((suit.obj.forbidKinds || []).includes(kind)) return { ok: false, why: 'В костюме «' + suit.obj.name + '» нельзя носить ' + (KIND_RU[kind] || kind).toLowerCase() };
    const bad = (suit.obj.forbidKeywords || []).find(k => (obj.keywords || []).some(x => x.name === k));
    if (bad) return { ok: false, why: 'Костюм «' + suit.obj.name + '» запрещает [' + bad + ']' };
  }
  // DOLL-12: двуручное и кибер-рука
  if (obj.twoHanded) {
    const anc = ancestorCyber(pack, d, slotPath);
    if (anc) return { ok: false, why: 'Двуручное нельзя: оружие ставится в кибер-конечность «' + anc.obj.name + '»' };
    const cy = cyberArms(pack, d);
    if (cy.length) return { ok: false, why: 'Двуручное нельзя: рука заменена кибернетикой — ' + cy[0].obj.name + ' (' + cy[0].path + ')' };
    const sib = (parent ? parent.children : d.slots).filter(s => isArmSlot(s) && s !== node);
    const free = sib.find(s => !s.item);
    if (!sib.length || !free) return { ok: false, why: 'Двуручное: нужна вторая свободная рука' };
  }
  if (isCyberLimb(obj) && isArmSlot(node)) {
    const th = twoHandedIn(pack, d);
    if (th) return { ok: false, why: 'Сначала снимите двуручное «' + th.obj.name + '» — кибер-рука не может его удерживать' };
  }
  return { ok: true };
}
function findSlot(d, path) {
  const segs = path.split('.');
  let node = (d.slots || []).find(s => s.id === segs[0]), parent = null;
  for (let i = 1; i < segs.length && node; i++) { parent = node; node = (node.children || []).find(s => s.id === segs[i]); }
  return { node, parent };
}
function* iterItems(d) {
  const walk = function* (n, path) {
    if (n.item && !n.item.ghost) yield { node: n, obj: null, path };
    for (const c of n.children || []) yield* walk(c, path + '.' + c.id);
  };
  for (const s of d.slots || []) yield* walk(s, s.id);
}
function equip(pack, ch, dollIdx, slotPath, obj) {
  const v = canEquip(pack, ch, dollIdx, slotPath, obj);
  if (!v.ok) return v;
  const d = ch.dolls[dollIdx];
  const { node, parent } = findSlot(d, slotPath);
  node.item = { itemId: obj.id };
  // grantsSlots (DOLL-07): предмет инстанциирует дочерние слоты; ёмкость = N параллельных слотов
  const kindCount = {};
  node.children = [];
  for (const g of obj.grantsSlots || []) {
    const k = g.kind || 'slot';
    const cap = Math.max(1, Math.min(12, g.capacity ?? 1));
    for (let j = 0; j < cap; j++) {
      kindCount[k] = (kindCount[k] || 0) + 1;
      node.children.push({ id: k + '#' + kindCount[k], label: (g.label || k) + (cap > 1 ? ' ' + (j + 1) : ''), accepts: g.accepts || [], capacity: 1,
        excludeGroup: g.excludeGroup || '', hitZone: g.hitZone || node.hitZone || '', modFor: g.modFor || '', tags: g.tags || [], item: null, children: [] });
    }
  }
  if (obj.twoHanded) {
    const sib = (parent ? parent.children : d.slots).filter(s => isArmSlot(s) && s !== node);
    const free = sib.find(s => !s.item);
    free.item = { itemId: obj.id, ghost: slotPath };
  }
  return { ok: true };
}
function unequip(ch, dollIdx, slotPath) {
  const d = ch.dolls[dollIdx];
  const { node } = findSlot(d, slotPath);
  if (!node || !node.item) return;
  if (node.item.ghost) return unequip(ch, dollIdx, node.item.ghost); // снятие призрака = снятие оригинала
  // снять призраков, ссылающихся на этот слот или его поддерево (по всему дереву, не только верхний уровень)
  const clearGhosts = nodes => { for (const s of nodes) { if (s.item && s.item.ghost && (s.item.ghost === slotPath || s.item.ghost.startsWith(slotPath + '.'))) s.item = null; clearGhosts(s.children || []); } };
  clearGhosts(d.slots);
  const removed = countItems(node);
  node.item = null; node.children = []; // поддерево с содержимым — никаких сирот
  return removed;
}
function countItems(node) { let n = node.item && !node.item.ghost ? 1 : 0; for (const c of node.children || []) n += countItems(c); return n; }

/* ---------- HIT: распределения и броски ---------- */
function diceDist(v) {
  const val = parseValue(v); if (!isDice(val)) return null;
  let dist = new Map([[0, 1]]), total = 1;
  for (const t of val.terms) {
    if (t.sides == null) { const nd = new Map(); for (const [k, c] of dist) nd.set(k + t.sign * t.value, c); dist = nd; continue; }
    if (t.count > 8 || t.sides > 200) return null;
    for (let i = 0; i < t.count; i++) {
      const nd = new Map();
      for (const [k, c] of dist) for (let f = 1; f <= t.sides; f++) { const key = k + t.sign * f; nd.set(key, (nd.get(key) || 0) + c); }
      dist = nd; total *= t.sides; if (total > 2e6) return null;
    }
  }
  return { dist, total };
}
// шанс, что бросок брони ≥ порога (попадание проигнорировано)
function armorChance(threshold, dice) {
  if (typeof threshold !== 'number' || !(threshold > 0)) return 0;
  const d = diceDist(dice || '2D6'); if (!d) return null;
  let ok = 0; for (const [k, c] of d.dist) if (k >= threshold) ok += c;
  return ok / d.total;
}
function zoneOfFace(pack, face) {
  return (pack.rules.hitLoc.zones || []).find(z => parseFaces(z.faces, pack.rules.hitLoc.die).includes(face)) || null;
}
// один бросок по механике: D8 зона → 2D6 против брони участка
function rollHit(pack, calc) {
  const R = pack.rules.hitLoc;
  const loc = rollDice('D' + R.die);
  const face = typeof loc.total === 'number' ? loc.total : 0;
  const zone = zoneOfFace(pack, face);
  const a = zone && calc.armor ? calc.armor[zone.id] : null;
  const need = a && typeof a.value === 'number' && a.value > 0 ? a.value : null;
  const roll = rollDice(R.armorDice);
  const ignored = need != null && typeof roll.total === 'number' && roll.total >= need;
  return { face, zone, armor: a, need, roll, ignored, hasArmor: need != null };
}
