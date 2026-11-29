/* сбор контекста и модов персонажа, полный пересчёт */
function computeCharacter(pack, ch) {
  const t0 = performance.now();
  const profile = pack.objects.find(o => o.id === ch.profileId && !o.deleted);
  const warnings = [];
  const stats = {}, traces = {}, base = {};
  for (const [k, d] of Object.entries(pack.statDefs)) { const raw = profile ? (profile.stats?.[k] ?? d.defaultValue ?? d.min ?? 0) : (d.defaultValue ?? d.min ?? 0); base[k] = parseValue(raw); stats[k] = base[k]; }
  const kwSet = new Set(); const kwList = []; const abilities = []; const weapons = []; const equipment = [];
  const slotFilled = {}; const slotNodes = {};
  const allMods = []; // {target,op,value,scope,cond,source,sourceId,priority,stack,zonePath,modeName}
  const pushMods = (mods, source, sourceId, zonePath, priority, modeName) => {
    for (const m of mods || []) allMods.push({ ...m, source, sourceId: m.sourceId || sourceId, priority: m.priority ?? priority ?? 0, zonePath, modeName });
  };
  const addKw = (name, param, source, zonePath, modeName, faction) => {
    const def = pack.keywords.find(k => k.name.toLowerCase() === name.toLowerCase() || (k.aliases || []).some(a => a.toLowerCase() === name.toLowerCase()));
    // гранты применяются на каждое вхождение (два ствола с Rapid Fire = два бонуса)
    if (def) for (const g of def.grants || []) pushMods(substMods(g.mods || [g], param), 'Кейворд ' + def.name + (param != null ? ' (' + param + ')' : '') + ' @ ' + source, 'kw:' + def.id + '@' + (zonePath || '') + ':' + (modeName || ''), zonePath || '', 0, modeName);
    const key = name.toLowerCase() + (param != null ? ':' + param : '');
    if (kwSet.has(key)) return;
    kwSet.add(key); kwSet.add(name.toLowerCase());
    kwList.push({ name, param, source, faction: !!faction });
    if (def && (def.grants || []).length) abilities.push({ name: def.name + (param != null ? ' (' + param + ')' : ''), text: subX(def.text, param), mods: [], source: 'Кейворд ' + def.name, granted: true });
  };
  if (profile) {
    (profile.factionKeywords || []).forEach(k => addKw(typeof k === 'string' ? k : k.name, typeof k === 'string' ? undefined : k.param, profile.name, '', '', true));
    (profile.keywords || []).forEach(k => addKw(k.name, k.param, profile.name));
    (profile.abilities || []).forEach(a => { const ab = pack.objects.find(o => o.id === a && o.type === 'ability'); if (ab) abilities.push({ ...ab, source: ab.name }); });
    pushMods(profile.mods, profile.name, profile.id, '');
  }
  // DOLL-10: костюм — полный комплект брони; надетая под ним броня не учитывается
  const suit = findSuit(pack, ch);
  const isSuppressed = obj => {
    if (!suit || suit.obj.id === obj.id) return false;
    if ((suit.obj.suppressKinds || []).includes(itemKind(obj))) return true;
    return (obj.keywords || []).some(k => (suit.obj.suppressKeywords || []).includes(k.name));
  };
  // обход кукол
  const visit = (node, path, dollName, depth, state) => {
    slotNodes[path] = node;
    if (depth > pack.rules.maxDepth + 1) { warnings.push('Превышен лимит глубины: ' + path); return; }
    slotFilled[path] = !!node.item;
    if (!node.item) { for (const c of node.children || []) visit(c, path + '.' + c.id, dollName, depth + 1, state); return; }
    const obj = pack.objects.find(o => o.id === node.item.itemId && !o.deleted);
    if (!obj) { warnings.push('Потерян предмет в ' + path); return; }
    const label = obj.name + ' — ' + pathLabel(pack, path);
    const isSuit = itemKind(obj) === 'suit';
    const dead = state.dead || (!state.suit && !node.item.ghost && isSuppressed(obj));
    equipment.push({ path, doll: dollName, obj, ghost: !!node.item.ghost, suppressed: dead && !node.item.ghost });
    if (node.item.ghost) return;
    const next = { suit: state.suit || isSuit, dead };
    if (!dead) {
      (obj.keywords || []).forEach(k => addKw(k.name, k.param, label, path));
      pushMods(obj.mods, label, obj.id + '@' + path, path, obj.priority);
      for (const aid of obj.grantAbilities || []) { const ab = pack.objects.find(o => o.id === aid && o.type === 'ability' && !o.deleted); if (ab) { abilities.push({ ...ab, source: label, granted: true }); pushMods(ab.mods, ab.name + ' (от ' + label + ')', ab.id + '@' + path, path); } }
      if (obj.type === 'weapon') {
        weapons.push({ obj, path, label, doll: dollName });
        for (const md of obj.modes || []) for (const k of md.keywords || []) addKw(k.name, k.param, label + ' · ' + md.name, path, md.name);
      }
    }
    for (const c of node.children || []) visit(c, path + '.' + c.id, dollName, depth + 1, next);
  };
  for (const d of ch.dolls || []) {
    const tpl = pack.dolls.find(x => x.id === d.dollId);
    const dollName = tpl ? tpl.name : d.dollId;
    for (const s of d.slots || []) visit(s, s.id, dollName, 1, { suit: false, dead: false });
    // DOLL-11: табличка свойств куклы — кейворды и спецправила, перетащенные вручную
    for (const tr of d.traits || []) {
      if (tr.kind === 'kw' && tr.name) addKw(tr.name, tr.param, 'Табличка: ' + dollName);
      else if (tr.kind === 'ability') {
        const ab = pack.objects.find(o => o.id === tr.id && o.type === 'ability' && !o.deleted);
        if (ab) { abilities.push({ ...ab, source: 'Табличка: ' + dollName, granted: true }); pushMods(ab.mods, ab.name + ' (табличка ' + dollName + ')', ab.id + '@plate:' + d.dollId, ''); }
        else warnings.push('Потеряно правило на табличке куклы ' + dollName);
      }
    }
  }
  for (const a of abilities) if (!a.granted) pushMods(a.mods, a.name, a.id + '@ab', '');
  // контекст: условия смотрят на базовые статы + кейворды + слоты (детерминизм)
  const ctx = { stats: base, keywords: kwSet, slots: slotFilled };
  // AR_ZONE: «броня того участка, куда установлен предмет» — резолвится по слоту
  const zoneStatOf = path => {
    if (!path) return null;
    const segs = path.split('.');
    for (let i = segs.length; i > 0; i--) {
      const n = slotNodes[segs.slice(0, i).join('.')];
      const hz = n ? (n.hitZone || guessZone(n.id)) : guessZone(segs[i - 1]);
      if (hz && ARMOR_STATS[hz]) return ARMOR_STATS[hz];
    }
    return null;
  };
  for (const m of allMods) if (m.target === 'stat:AR_ZONE' && !zoneStatOf(m.zonePath)) warnings.push('«' + m.source + '»: броня AR_ZONE не применена — слот не привязан к зоне попадания');
  // MOD: статы профиля (scope profile или zone, weapon:self исключаем).
  for (const k of Object.keys(pack.statDefs)) {
    const mods = allMods.filter(m => {
      let target = m.target;
      if (target === 'stat:AR_ZONE') { const z = zoneStatOf(m.zonePath); if (!z) return false; target = 'stat:' + z; }
      if (target !== 'stat:' + k) return false;
      if (m.scope === 'weapon:self') return false;
      if ((m.scope || '').startsWith('zone:') && m.zonePath && !zoneHit(m.zonePath, m.scope.slice(5))) return false;
      return true;
    });
    const r = applyMods(base[k], mods.map(m => ({ ...m, target: 'stat:' + k })), pack.statDefs[k], ctx, warnings);
    stats[k] = r.value; traces[k] = r.trace;
  }
  // броски (MOD-03, капы из rules): условия и стек-политики работают как у статов
  const rolls = {};
  for (const rk of ['hit', 'wound', 'save']) {
    const cap = pack.rules.rollCaps[rk] ?? 1;
    const mods = allMods.filter(m => m.target === 'roll:' + rk).map(m => ({ ...m }));
    let sum = 0; const tr = [{ source: 'База', op: 'base', value: 0, delta: 0 }];
    const seen = new Map();
    for (const m of mods) {
      if (m.cond) {
        try { if (!evalExpr(m.cond, ctx)) { m.rejected = true; m.reason = 'условие ложно: ' + m.cond; } }
        catch (e) { m.rejected = true; m.reason = e.message; }
      }
      if (!m.rejected && (m.stack === 'unique' || m.stack === 'highest')) {
        const key = m.sourceId + '|' + m.target;
        const prev = seen.get(key);
        if (prev) {
          if (m.stack === 'unique') { m.rejected = true; m.reason = 'unique: уже применён'; }
          else {
            let nv = 0, pv = 0;
            try { nv = Math.abs(numOf(m.value, ctx)); } catch (e) { }
            try { pv = Math.abs(numOf(prev.value, ctx)); } catch (e) { }
            if (nv <= pv) { m.rejected = true; m.reason = 'highest: есть более сильный'; }
            else { prev.rejected = true; prev.reason = 'highest: заменён более сильным'; sum -= prev.delta || 0; }
          }
        }
        if (!m.rejected) seen.set(key, m);
      }
      let v = 0;
      if (!m.rejected) {
        try { v = numOf(m.value, ctx); } catch (e) { m.rejected = true; m.reason = e.message; }
        if (m.op === 'worsen') v = -Math.abs(v);
        if (m.op === 'improve') v = Math.abs(v);
      }
      if (!m.rejected) sum += v;
      m.delta = m.rejected ? 0 : v; tr.push(m);
    }
    let val = sum;
    if (val > cap) { tr.push({ source: 'Кап броска', op: 'clamp', delta: cap - val, reason: 'кап +' + cap }); val = cap; }
    if (val < -cap) { tr.push({ source: 'Кап броска', op: 'clamp', delta: -cap - val, reason: 'кап −' + cap }); val = -cap; }
    rolls[rk] = { value: val, trace: tr };
  }
  // оружие: все режимы + weapon:self и зональные моды предков
  const weaponRows = weapons.map(w => {
    const modes = (w.obj.modes && w.obj.modes.length ? w.obj.modes : [w.obj]);
    return {
      ...w, modes: modes.map(mode => {
        const st = {};
        const modeName = mode.name || '—';
        for (const f of ['A', 'S', 'AP', 'D']) {
          const b = parseValue(mode[f] ?? 0);
          const mods = allMods.filter(m => m.target === 'stat:' + f &&
            (!m.modeName || m.modeName === modeName) &&
            (m.scope === 'weapon:self' ? m.zonePath === w.path : (m.scope || '').startsWith('zone:') && zoneHit(w.path, m.scope.slice(5))));
          const def = { direction: f === 'AP' ? 'lowerBetter' : 'higherBetter', min: f === 'A' ? 1 : undefined };
          st[f] = applyMods(b, mods.map(m => ({ ...m })), def, ctx, warnings);
        }
        // точность: у модели есть WS/BS, у ствола — только модификатор (−1 точнее, +1 хуже)
        const skillMods = allMods.filter(m => m.target === 'weapon:skill' &&
          (!m.modeName || m.modeName === modeName) &&
          (m.scope === 'weapon:self' ? m.zonePath === w.path : (m.scope || '').startsWith('zone:') && zoneHit(w.path, m.scope.slice(5))));
        const sm = applyMods(parseValue(mode.skillMod ?? 0), skillMods.map(m => ({ ...m })), { direction: 'lowerBetter', min: -4, max: 4 }, ctx, warnings);
        const melee = isMeleeMode(mode, w.obj);
        const sk = melee ? 'WS' : 'BS';
        const bs = stats[sk];
        const modNum = typeof sm.value === 'number' ? sm.value : 0;
        const eff = typeof bs === 'number' ? Math.max(2, Math.min(6, bs + modNum)) : null;
        return { name: modeName, range: mode.range ?? w.obj.range ?? '—', type: mode.type ?? w.obj.weaponType ?? '',
          skill: { mod: sm.value, modText: typeof sm.value === 'number' ? (sm.value > 0 ? '+' + sm.value : sm.value < 0 ? String(sm.value) : '—') : valueText(sm.value), trace: sm.trace, stat: sk, base: bs, eff, melee },
          keywords: mode.keywords || w.obj.keywords || [], stats: st };
      })
    };
  });
  // броня по зонам попадания
  const armor = {};
  for (const z of pack.rules.hitLoc.zones) {
    const key = z.stat || ARMOR_STATS[z.id] || 'AR_TORSO';
    const val = stats[key] ?? 0;
    armor[z.id] = { id: z.id, label: z.label, stat: key, faces: parseFaces(z.faces, pack.rules.hitLoc.die), value: val, info: valueInfo(val), trace: traces[key] || [], chance: armorChance(val, pack.rules.hitLoc.armorDice) };
  }
  // очки
  let points = profile?.points || 0;
  for (const e of equipment) if (!e.ghost) points += e.obj.points || 0;
  return { stats, base, traces, rolls, keywords: kwList, abilities, weapons: weaponRows, equipment, armor, suit, hitRules: pack.rules.hitLoc, points, warnings, ms: round2(performance.now() - t0) };
}
function isMeleeMode(mode, obj){
  const s = (String(mode?.type ?? '') + ' ' + String(mode?.range ?? obj?.range ?? '')).toLowerCase();
  return /melee|ближ|бб|рукоп/.test(s);
}
