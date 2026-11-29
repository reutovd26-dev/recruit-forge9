const SHEET_SECTIONS = [['stats','Характеристики'],['loadout','Стартовое снаряжение'],['weapons','Оружие'],['armor','Броня по зонам'],['equipment','Прочее снаряжение'],['wargearOptions','Варианты снаряжения'],['abilities','Способности'],['upgrades','Улучшения'],['factionKeywords','Ключевые слова фракции'],['keywords','Ключевые слова'],['rolls','Модификаторы бросков']];
const WEAPON_COLUMNS = [['name','Оружие / режим'],['range','Дальность'],['type','Тип'],['skill','BS/WS ±'],['hit','Попадание'],['A','A'],['S','S'],['AP','AP'],['D','D'],['keywords','Способности']];
const DEFAULT_WCOLS = ['name','range','type','skill','A','S','AP','D','keywords'];
/* ---------- HIT: зоны попадания и броня ----------
   Попадание → D8: 1 голова, 2–4 торс, 5–6 руки, 7–8 ноги.
   Броня участка проходится на 2D6: бросок ≥ порога = попадание проигнорировано.
   У профиля расы врождённой брони нет — только надетая. */
const HIT_ZONES = [['head','Голова'],['torso','Торс'],['arms','Руки'],['legs','Ноги']];
const ARMOR_STATS = { head:'AR_HEAD', torso:'AR_TORSO', arms:'AR_ARMS', legs:'AR_LEGS' };
const MOD_KINDS = ['weaponmod','armormod','suitmod','mod'];
const ITEM_KINDS = [['armor','Броня'],['implant','Имплант'],['cyberlimb','Кибер-конечность'],['gear','Обмундирование'],['suit','Костюм / экзоскелет'],['weaponmod','Мод оружия'],['armormod','Мод брони'],['suitmod','Мод костюма']];
const KIND_RU = Object.fromEntries(ITEM_KINDS);
function itemKindLabel(o){ return o ? (o.type==='weapon'?'Оружие':(KIND_RU[o.itemKind]||'Предмет')) : '—'; }
function defaultHitRules(){ return { die:8, armorDice:'2D6', zones:[
  { id:'head',  label:'Голова', faces:'1',   stat:'AR_HEAD' },
  { id:'torso', label:'Торс',   faces:'2-4', stat:'AR_TORSO' },
  { id:'arms',  label:'Руки',   faces:'5-6', stat:'AR_ARMS' },
  { id:'legs',  label:'Ноги',   faces:'7-8', stat:'AR_LEGS' } ] }; }
function normalizeHitRules(r){
  const d=defaultHitRules(); r=(r&&typeof r==='object')?r:{};
  const die=Math.max(2,Math.min(100,Math.round(+r.die||d.die)));
  let ad='2D6'; try{ if(r.armorDice && parseDice(r.armorDice)) ad=r.armorDice; }catch(e){}
  const src=Array.isArray(r.zones)&&r.zones.length?r.zones:d.zones;
  const zones=src.map((z,i)=>({ id:String(z.id||d.zones[i]?.id||'zone'+i), label:String(z.label||z.id||'Зона'), faces:String(z.faces??d.zones[i]?.faces??'1'), stat:String(z.stat||ARMOR_STATS[z.id]||d.zones[i]?.stat||'AR_TORSO') }));
  return { die, armorDice:ad, zones };
}
// «1», «2-4», «5,6» → список граней
function parseFaces(src, die){
  const out=new Set();
  for(const part of String(src??'').split(',')){
    const p=part.trim(); if(!p) continue;
    const m=/^(\d+)\s*[-–]\s*(\d+)$/.exec(p);
    if(m){ const a=Math.min(+m[1],+m[2]), b=Math.max(+m[1],+m[2]); for(let i=a;i<=b;i++) if(i>=1&&i<=die) out.add(i); }
    else if(/^\d+$/.test(p)){ const v=+p; if(v>=1&&v<=die) out.add(v); }
  }
  return [...out].sort((a,b)=>a-b);
}
function armorStatDefs(){
  const mk=(label,zone)=>({ label, direction:'higherBetter', min:0, max:12, defaultValue:0, group:'armor', zone, zeroText:'—', hint:'Порог 2D6: бросок ≥ значения игнорирует попадание. 0 — брони нет.' });
  return { AR_HEAD:mk('Броня: голова','head'), AR_TORSO:mk('Броня: торс','torso'), AR_ARMS:mk('Броня: руки','arms'), AR_LEGS:mk('Броня: ноги','legs') };
}
function guessZone(id){
  const s=String(id||'').toLowerCase();
  if(/^head|helm|голова/.test(s)) return 'head';
  if(/^torso|^chest|^body|торс|корпус/.test(s)) return 'torso';
  if(/^arm|^hand|рук|кисть/.test(s)) return 'arms';
  if(/^leg|ног/.test(s)) return 'legs';
  return '';
}
function orderKeys(keys, order){ const all=[...new Set(keys)]; const out=(Array.isArray(order)?order:[]).filter(k=>all.includes(k)); for(const k of all) if(!out.includes(k)) out.push(k); return out; }
function defaultSheetLayout(){ return { sections:SHEET_SECTIONS.map(([id])=>({id,visible:true})), statOrder:null, weaponColumns:[...DEFAULT_WCOLS], statColumns:0, theme:'forge', showSources:false, showDelta:true, showPoints:true }; }
function normalizeSheetLayout(l, statKeys){
  const d=defaultSheetLayout(); l=(l&&typeof l==='object')?l:{};
  const ids=SHEET_SECTIONS.map(x=>x[0]); const src=Array.isArray(l.sections)?l.sections:[];
  const sections=[]; for(const it of src){ const id=typeof it==='string'?it:it?.id; if(ids.includes(id)&&!sections.some(x=>x.id===id)) sections.push({id,visible:typeof it==='object'?it.visible!==false:true}); }
  for(const id of ids) if(!sections.some(x=>x.id===id)) sections.push({id,visible:true});
  const wc=WEAPON_COLUMNS.map(x=>x[0]); const cols=Array.isArray(l.weaponColumns)?l.weaponColumns.filter(k=>wc.includes(k)):d.weaponColumns;
  return { sections, statOrder:Array.isArray(l.statOrder)?[...new Set(l.statOrder.filter(k=>(statKeys||[]).includes(k)))]:null,
    weaponColumns:[...new Set(Array.isArray(l.weaponColumns)?cols:d.weaponColumns)], statColumns:Math.max(0,Math.min(12,Math.round(+l.statColumns||0))),
    theme:l.theme==='classic'?'classic':'forge', showSources:!!l.showSources, showDelta:l.showDelta!==false, showPoints:l.showPoints!==false };
}
function effectiveSheetLayout(pack,ch){
  const keys=Object.keys(pack.statDefs||{}); let out=normalizeSheetLayout(pack.sheetLayout,keys);
  const prof=(pack.objects||[]).find(o=>o.id===ch?.profileId);
  for(const layer of [prof?.sheetLayout,ch?.sheetLayout]){ if(!layer) continue; const n=normalizeSheetLayout(layer,keys); out={...out,...n,statOrder:n.statOrder||out.statOrder}; }
  out.statOrder=out.statOrder||orderKeys(keys,null); return out;
}

/* ---------- DATA-01: миграции ---------- */
function normalizeZone(z){
  z=(z&&typeof z==='object')?z:{};
  return { id:String(z.id||'slot#1'), label:String(z.label||z.id||'Слот'), accepts:Array.isArray(z.accepts)?z.accepts:[],
    capacity:Math.max(1,Math.min(12,Math.round(+z.capacity||1))), excludeGroup:z.excludeGroup||'',
    hitZone:HIT_ZONES.some(h=>h[0]===z.hitZone)?z.hitZone:guessZone(z.id), tags:Array.isArray(z.tags)?z.tags:[] };
}
function normalizeGrant(g){
  g=(g&&typeof g==='object')?g:{};
  return { kind:String(g.kind||'slot'), label:String(g.label||g.kind||'Слот'), accepts:Array.isArray(g.accepts)?g.accepts:[],
    capacity:Math.max(1,Math.min(12,Math.round(+g.capacity||1))), excludeGroup:g.excludeGroup||'',
    hitZone:HIT_ZONES.some(h=>h[0]===g.hitZone)?g.hitZone:'', modFor:g.modFor||'' };
}
function normalizeMode(md){
  md=(md&&typeof md==='object')?md:{};
  let sm=md.skillMod;
  if(sm==null){ // старый формат: skill «3+» — модификатор неизвестен, считаем 0
    const raw=String(md.skill??'').trim();
    sm=/^[+-]\d+$/.test(raw)?+raw:0;
  }
  sm=Math.max(-4,Math.min(4,Math.round(+sm||0)));
  const out={ ...md, skillMod:sm };
  delete out.skill;
  out.keywords=Array.isArray(md.keywords)?md.keywords:[];
  return out;
}
function migrate(pack) {
  if (!pack || typeof pack !== 'object') throw new Error('Не JSON-пак');
  const from = +pack.schemaVersion || 1;
  pack.schemaVersion = from;
  pack.name = pack.name || '40k-mod';
  pack.statDefs = (pack.statDefs && typeof pack.statDefs==='object') ? pack.statDefs : {};
  for(const [k,d] of Object.entries(pack.statDefs)){ if(!d||typeof d!=='object') pack.statDefs[k]={label:k}; const x=pack.statDefs[k]; x.label=x.label||k; x.direction=x.direction==='lowerBetter'?'lowerBetter':'higherBetter'; if(x.defaultValue==null && x.min!=null) x.defaultValue=x.min; }
  pack.rules = Object.assign({ rollCaps: { hit: 1, wound: 1, save: 1 }, maxDepth: 3 }, pack.rules || {});
  pack.rules.rollCaps = Object.assign({ hit: 1, wound: 1, save: 1 }, pack.rules.rollCaps || {});
  pack.rules.hitLoc = normalizeHitRules(pack.rules.hitLoc);
  for (const k of ['keywords', 'objects', 'dolls', 'characters', 'savedViews']) pack[k] = Array.isArray(pack[k]) ? pack[k] : [];
  pack.roster = Object.assign({ charIds: [], limits: { points: 1000, maxChars: 10, maxDup: 3 } }, pack.roster || {});
  pack.roster.charIds = Array.isArray(pack.roster.charIds) ? pack.roster.charIds : [];
  pack.roster.limits = Object.assign({ points: 1000, maxChars: 10, maxDup: 3 }, pack.roster.limits || {});
  const notes = [];
  const allModLists = [];
  for (const o of pack.objects) { o.mods = o.mods || []; allModLists.push(o.mods); }
  for (const k of pack.keywords) { k.aliases=k.aliases||[]; k.params=k.params||[]; k.grants=k.grants||[]; for(const g of k.grants) allModLists.push(g.mods||[g]); }
  /* --- v1 → v2: STR удалён, SV заменён зональной бронёй, skill → skillMod --- */
  if (from < 2) {
    if (pack.statDefs.STR) {
      delete pack.statDefs.STR;
      for (const o of pack.objects) if (o.stats && o.stats.STR != null) { if (o.stats.S == null) o.stats.S = o.stats.STR; delete o.stats.STR; }
      for (const list of allModLists) for (const m of list) if (m && m.target === 'stat:STR') m.target = 'stat:S';
      notes.push('v2: характеристика STR удалена — все моды и значения перенесены в S (Сила).');
    }
    for (const [k, v] of Object.entries(armorStatDefs())) if (!pack.statDefs[k]) pack.statDefs[k] = v;
    if (pack.statDefs.SV) {
      const zoneOfScope = sc => { const z=String(sc||'').startsWith('zone:')?String(sc).slice(5):''; return ({head:'head',torso:'torso',arm:'arms',leg:'legs'})[z]||''; };
      const conv = m => {
        const z = zoneOfScope(m.scope);
        const targets = z ? [ARMOR_STATS[z]] : Object.values(ARMOR_STATS);
        let op = m.op, value = m.value;
        if (op === 'improve') { op = 'add'; value = typeof value==='number'?Math.abs(value):value; }
        else if (op === 'worsen') { op = 'add'; value = typeof value==='number'?-Math.abs(value):'-'+value; }
        return targets.map(t => ({ ...m, target: 'stat:' + t, op, value, scope: 'profile' }));
      };
      for (const list of allModLists) {
        for (let i = list.length - 1; i >= 0; i--) {
          const m = list[i]; if (!m || m.target !== 'stat:SV') continue;
          list.splice(i, 1, ...conv(m));
        }
      }
      for (const o of pack.objects) if (o.stats) delete o.stats.SV;
      delete pack.statDefs.SV;
      Object.assign(pack.statDefs, armorStatDefs());
      notes.push('v2: общая броня SV заменена четырьмя зональными порогами (голова/торс/руки/ноги). Врождённой брони у профиля больше нет.');
    }
    for (const o of pack.objects) if (o.type === 'weapon') o.modes = (o.modes || []).map(normalizeMode);
    notes.push('v2: у оружия колонка BS/WS стала модификатором точности (−1 точнее, +1 хуже); старые значения «3+» сброшены в 0.');
    for (const d of pack.dolls) d.zones = (d.zones || []).map(normalizeZone);
    if (Array.isArray(pack.sheetLayout?.statOrder)) pack.sheetLayout.statOrder = pack.sheetLayout.statOrder.filter(k => k !== 'STR' && k !== 'SV');
    pack.schemaVersion = 2;
  }
  /* --- нормализация v2 (идемпотентна) --- */
  for (const o of pack.objects) {
    o.keywords = o.keywords || []; o.deleted = !!o.deleted;
    if (o.type === 'weapon') o.modes = (o.modes || []).map(normalizeMode);
    if (o.type === 'item') {
      o.itemKind = o.itemKind || 'gear';
      o.grantsSlots = (o.grantsSlots || []).map(normalizeGrant);
      if (o.itemKind === 'suit') {
        o.fitsSizes = Array.isArray(o.fitsSizes) ? o.fitsSizes.map(Number).filter(Number.isFinite) : [];
        o.suppressKinds = Array.isArray(o.suppressKinds) ? o.suppressKinds : ['armor'];
        o.suppressKeywords = Array.isArray(o.suppressKeywords) ? o.suppressKeywords : [];
        o.forbidKinds = Array.isArray(o.forbidKinds) ? o.forbidKinds : [];
        o.forbidKeywords = Array.isArray(o.forbidKeywords) ? o.forbidKeywords : [];
      }
      if (MOD_KINDS.includes(o.itemKind)) o.modFor = o.modFor || ({ weaponmod:'weapon', armormod:'armor', suitmod:'suit' })[o.itemKind] || 'any';
    }
    if (o.type === 'profile') { o.factionKeywords = Array.isArray(o.factionKeywords) ? o.factionKeywords : []; o.size = Math.max(1, Math.round(+o.size || 1)); o.wargearOptions = o.wargearOptions || ''; }
    if (o.type === 'ability') o.group = o.group || '';
    if (o.sheetLayout) o.sheetLayout = normalizeSheetLayout(o.sheetLayout, Object.keys(pack.statDefs));
  }
  for (const d of pack.dolls) { d.zones = (Array.isArray(d.zones) ? d.zones : []).map(normalizeZone); d.kind = d.kind || 'body'; }
  for (const c of pack.characters) normalizeChar(c);
  pack.sheetLayout = normalizeSheetLayout(pack.sheetLayout || (Array.isArray(pack.statOrder)?{statOrder:pack.statOrder}:null), Object.keys(pack.statDefs));
  if (notes.length) pack.migrationNotes = [...(pack.migrationNotes || []), ...notes].slice(-20);
  return pack;
}
// приведение персонажа к рабочей форме (импорт/старые сохранения не роняют UI)
function normalizeChar(c) {
  c.id = c.id || uid(); c.name = c.name || 'Без имени'; c.sheetLayout = c.sheetLayout || null;
  c.dolls = Array.isArray(c.dolls) ? c.dolls : [];
  for (const d of c.dolls) {
    d.slots = Array.isArray(d.slots) ? d.slots : [];
    d.traits = Array.isArray(d.traits) ? d.traits.filter(t => t && (t.kind === 'kw' ? t.name : t.id)) : [];
    const fix = n => { n.children = Array.isArray(n.children) ? n.children : []; n.accepts = n.accepts || []; n.hitZone = HIT_ZONES.some(h => h[0] === n.hitZone) ? n.hitZone : guessZone(n.id); n.tags = Array.isArray(n.tags) ? n.tags : []; n.children.forEach(fix); };
    d.slots.forEach(fix);
  }
  return c;
}
