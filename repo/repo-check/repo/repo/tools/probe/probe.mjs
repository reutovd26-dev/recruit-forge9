import { Core, presetPack } from '../load-core.mjs';
const P = presetPack();
const O = n => P.objects.find(o => o.name === n);
for (const ch of P.characters) {
  const c = Core.computeCharacter(P, ch);
  console.log('===', ch.name, '| очки', c.points, '| предупреждения', c.warnings);
  console.log('  статы', Object.entries(c.stats).map(([k,v])=>k+'='+Core.valueText(v)).join(' '));
  console.log('  броня', Object.values(c.armor).map(a=>a.label+' '+Core.valueText(a.value)+' ('+Math.round((a.chance||0)*100)+'%)').join(' | '));
  console.log('  костюм', c.suit ? c.suit.obj.name+' @'+c.suit.path : 'нет');
  console.log('  экип', c.equipment.filter(e=>!e.ghost).map(e=>e.obj.name+(e.suppressed?' [НЕ УЧТЕН]':'')+' @'+e.path).join(', '));
  console.log('  оружие', c.weapons.map(w=>w.obj.name+' '+w.modes.map(m=>m.skill.stat+' '+Core.valueText(m.skill.base)+'→'+m.skill.eff+'+ (мод '+m.skill.modText+')').join()).join(' | '));
  console.log('  кейворды', c.keywords.map(k=>k.name+(k.faction?'*':'')).join(', '));
}
// двуручное + кибер-рука в одном теле
const ch = { id:'t', name:'T', profileId:O('Техножрец').id, dolls:P.dolls.map(d=>Core.instDoll(d.id,d)) };
console.log('\n--- кибер-рука в руку 1, затем двуручный молот в руку 2');
console.log(Core.equip(P, ch, 0, 'arm#1', O('Кибер-рука')));
console.log(Core.canEquip(P, ch, 0, 'arm#2', O('Двуручный молот')));
console.log('обратно: молот в руку1, потом кибер-рука в руку2 (после снятия)');
const ch2 = { id:'t2', name:'T2', profileId:O('Техножрец').id, dolls:P.dolls.map(d=>Core.instDoll(d.id,d)) };
console.log(Core.equip(P, ch2, 0, 'arm#1', O('Двуручный молот')));
console.log(Core.canEquip(P, ch2, 0, 'arm#2', O('Кибер-рука')));
console.log('\n--- костюм не по размеру');
console.log(Core.canEquip(P, ch2, 3, 'suit#1', O('Кризис-костюм XV8')));
console.log('--- терминатор поверх карапакса');
const ch3 = { id:'t3', name:'T3', profileId:O('Десантник').id, dolls:P.dolls.map(d=>Core.instDoll(d.id,d)) };
Core.equip(P, ch3, 0, 'torso#1', O('Карапакс'));
console.log(Core.canEquip(P, ch3, 3, 'suit#1', O('Терминаторская броня')));
console.log(Core.equip(P, ch3, 3, 'suit#1', O('Силовая броня Астартес')));
console.log('после силовой:', Core.canEquip(P, ch3, 0, 'head#1', O('Шлем ауспекс')));
const c3=Core.computeCharacter(P,ch3);
console.log('броня', Object.values(c3.armor).map(a=>a.label+' '+Core.valueText(a.value)).join(' | '), '| карапакс учтен?', !c3.equipment.find(e=>e.obj.name==='Карапакс').suppressed);
console.log('\n--- симулятор');
for(let i=0;i<5;i++){ const r=Core.rollHit(P,c3); console.log('D8='+r.face, r.zone?.label, 'нужно', r.need, '2D6='+r.roll.total, r.ignored?'IGNORED':'HIT'); }
