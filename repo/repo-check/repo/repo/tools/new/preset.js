function presetPack() {
  const statDefs = {
    M:  { label: 'Движение', direction: 'higherBetter', min: 0, max: 24, suffix: '"' },
    WS: { label: 'Ближ. бой', direction: 'lowerBetter', min: 2, max: 6 },
    BS: { label: 'Стрельба', direction: 'lowerBetter', min: 2, max: 6 },
    S:  { label: 'Сила', direction: 'higherBetter', min: 1, max: 20 },
    T:  { label: 'Стойкость', direction: 'higherBetter', min: 1, max: 12 },
    W:  { label: 'Раны', direction: 'higherBetter', min: 1, max: 30 },
    A:  { label: 'Атаки', direction: 'higherBetter', min: 0, max: 20, defaultValue: 3 },
    Ld: { label: 'Лидерство', direction: 'lowerBetter', min: 4, max: 10 },
    INV:{ label: 'Инвул.', direction: 'lowerBetter', min: 0, max: 7, defaultValue: 0, zeroText: '—' },
    BASE:{ label: 'База', direction: 'higherBetter', format: 'text', defaultValue: '32mm' },
    OC: { label: 'Контроль', direction: 'higherBetter', min: 0, max: 20, defaultValue: 1 },
    ...Core.armorStatDefs(),
  };
  const statOrder = ['M','WS','BS','S','T','W','A','Ld','INV','BASE','OC','AR_HEAD','AR_TORSO','AR_ARMS','AR_LEGS'];
  const kw = (name, aliases, params, text, grants) => ({ id: Core.uid(), name, aliases, params, text, grants: grants || [] });
  const keywords = [
    kw('Feel No Pain', ['FNP', 'Не чувствовать боль'], ['X'], 'Каждый раз, когда модель теряет рану, бросьте D6: при результате X+ рана игнорируется.', []),
    kw('Sustained Hits', ['Sustained', 'Продолжительные попадания'], ['X'], 'Критическое попадание даёт X дополнительных попаданий.', []),
    kw('Lethal Hits', ['Смертельные попадания'], [], 'Критическое попадание автоматически ранит цель.', []),
    kw('Devastating Wounds', ['Разрушительные раны'], [], 'Критическая рана наносит смертельные раны, минуя броски брони.', []),
    kw('Twin-linked', ['Спаренное'], [], 'Перебрасывайте броски раны этим оружием.', []),
    kw('Rapid Fire', ['Шквальный огонь'], ['X'], 'Дополнительные X атак на половине дистанции.', []),
    kw('Blast', ['Взрывное'], [], '+1 атака за каждые 5 моделей в целевом отряде.', []),
    kw('Torrent', ['Поток'], [], 'Оружие попадает автоматически.', []),
    kw('Hazardous', ['Опасное'], [], 'После стрельбы бросьте D6 за каждое такое оружие: на 1 носитель уничтожается.', []),
    kw('Anti-X', ['Anti', 'Против'], ['X', 'Y'], 'Критическая рана против целей с кейвордом X при броске Y+.', []),
    kw('Пробитие', ['Penetration'], ['X'], 'Улучшите пробитие (AP) этого оружия на X.', [{ target: 'stat:AP', op: 'improve', value: 'X', scope: 'weapon:self', stack: 'stack' }]),
    kw('Точное', ['Accurate'], ['X'], 'Модификатор точности оружия −X: попасть легче.', [{ target: 'weapon:skill', op: 'add', value: '-X', scope: 'weapon:self', stack: 'stack' }]),
    kw('Неточное', ['Inaccurate', 'Неуклюжее'], ['X'], 'Модификатор точности оружия +X: попасть труднее.', [{ target: 'weapon:skill', op: 'add', value: 'X', scope: 'weapon:self', stack: 'stack' }]),
    kw('Пехота', ['Infantry'], [], 'Модель — пехота.', []),
    kw('Персонаж', ['Character'], [], 'Модель — персонаж: её нельзя выбрать целью, пока рядом есть отряд.', []),
    kw('Капитан', ['Captain'], [], 'Модель — капитан: может получать улучшения Chapter Command.', []),
    kw('Механикус', ['Adeptus Mechanicus'], [], 'Модель принадлежит Механикус.', []),
    kw('Кибернетика', ['Cybernetica'], [], 'Кибернетический компонент; принимается имплант-слотами.', []),
    kw('Кибер-конечность', ['Cyberlimb', 'Бионическая рука'], [], 'Рука заменена кибернетикой. Двуручное оружие в такое тело не берётся: хват не синхронизирован.', []),
    kw('Громоздкий', ['Bulky'], [], 'Громоздкое снаряжение: не помещается в лёгкие костюмы.', []),
    kw('Терминатор', ['Terminator'], [], 'Модель в терминаторской броне.', []),
    kw('Прыжковый ранец', ['Jump Pack'], [], 'Модель имеет прыжковый ранец: полёт и прыжок.', []),
  ];
  const mkMod = (target, op, value, scope, cond) => ({ target, op, value, scope: scope || 'profile', cond: cond || '', stack: 'stack', priority: 0 });
  const obj = (type, name, extra) => Object.assign({ id: Core.uid(), type, name, folder: '', keywords: [], mods: [], points: 0, text: '', deleted: false }, extra);
  const zoneArmor = (h, t, a, l) => [mkMod('stat:AR_HEAD', 'add', h), mkMod('stat:AR_TORSO', 'add', t), mkMod('stat:AR_ARMS', 'add', a), mkMod('stat:AR_LEGS', 'add', l)];
  const grant = (kind, label, accepts, capacity, hitZone, extra) => Object.assign({ kind, label, accepts, capacity: capacity || 1, hitZone: hitZone || '', excludeGroup: '' }, extra || {});
  const objects = [];
  /* --- профили --- */
  const pTech = obj('profile', 'Техножрец', { folder: 'Механикус', points: 65, size: 1,
    stats: { M: 6, WS: 4, BS: 3, S: 4, T: 4, W: 4, A: 3, Ld: 7, INV: 5, BASE: '32mm', OC: 1 },
    keywords: [{ name: 'Пехота' }, { name: 'Механикус' }], factionKeywords: [{ name: 'Империум' }, { name: 'Адептус Механикус' }],
    text: 'Служитель Омниссии. Носитель [Кибернетика] и священных имплантов. Врождённой брони нет — только надетая.' });
  const pSkit = obj('profile', 'Скитарий-рейнджер', { folder: 'Механикус', points: 8, size: 1,
    stats: { M: 6, WS: 4, BS: 3, S: 3, T: 3, W: 1, A: 2, Ld: 7, INV: 0, BASE: '32mm', OC: 2 },
    keywords: [{ name: 'Пехота' }], factionKeywords: [{ name: 'Империум' }, { name: 'Адептус Механикус' }] });
  const pMarine = obj('profile', 'Десантник', { folder: 'Адептус Астартес', points: 18, size: 2,
    stats: { M: 6, WS: 3, BS: 3, S: 4, T: 4, W: 2, A: 3, Ld: 6, INV: 0, BASE: '32mm', OC: 1 },
    keywords: [{ name: 'Пехота' }], factionKeywords: [{ name: 'Империум' }, { name: 'Адептус Астартес' }] });
  const pPilot = obj('profile', 'Пилот кризиса', { folder: 'Тау', points: 30, size: 3,
    stats: { M: 8, WS: 5, BS: 4, S: 4, T: 3, W: 3, A: 2, Ld: 8, INV: 0, BASE: '60mm', OC: 1 },
    keywords: [{ name: 'Пехота' }], factionKeywords: [{ name: 'Империя Тау' }], text: 'Пилот боевого костюма: без костюма почти беспомощен.' });
  /* --- абилки --- */
  const aStr = obj('ability', 'Благословение Омниссии', { text: '+1 к Силе носителя.', mods: [mkMod('stat:S', 'add', 1)], group: 'unit' });
  const aHit = obj('ability', 'Наводчик', { text: '+2 к броску попадания (кап применяется).', mods: [mkMod('roll:hit', 'add', 2)], group: 'unit' });
  const aAngels = obj('ability', 'Ангелы Смерти', { folder: 'Адептус Астартес', group: 'core', text: 'Атаки модели имеют [Sustained Hits 1] и [Lethal Hits] против целей без кейворда Монстр/Техника.' });
  const aIron = obj('ability', 'Железный нимб', { folder: 'Адептус Астартес', group: 'unit', text: 'Модель имеет инвуль 4+.', mods: [mkMod('stat:INV', 'set', 4)] });
  const aRites = obj('ability', 'Обряды битвы (Аура)', { folder: 'Космические Волки', group: 'aura', text: 'Пока дружественный отряд Космических Волков в 6" от модели, при атаке этого отряда перебрасывайте бросок попадания 1.' });
  const pCapt = obj('profile', 'Капитан Космических Волков', { folder: 'Космические Волки', points: 85, size: 2,
    stats: { M: 6, WS: 2, BS: 2, S: 4, T: 4, W: 5, A: 4, Ld: 9, INV: 0, BASE: '32mm', OC: 1 },
    keywords: [{ name: 'Пехота' }, { name: 'Персонаж' }, { name: 'Капитан' }],
    factionKeywords: [{ name: 'Империум' }, { name: 'Адептус Астартес' }, { name: 'Космические Волки' }],
    abilities: [aAngels.id, aIron.id, aRites.id],
    loadout: 'Капитан экипирован: болт-пистолет; мастер-крафт болтган; астартес цепной меч; фрак-гранаты; крак-гранаты.',
    wargearOptions: '• Мастер-крафт болтган можно заменить на: 1 штурмовой щит (макс. 1); 1 оружие из списка Combi; 1 оружие из списка Pistols; 1 оружие из списка Melee.\n• Астартес цепной меч можно заменить на: 1 реликтовый клинок; 1 оружие из списка Melee; 1 штурмовой щит (макс. 1).\n• Модель можно оснастить 1 прыжковым ранцем.',
    upgrades: 'Капитан может получить улучшение Chapter Command: Chapter Master +35 (Power Rating +2).',
    text: 'Ветеран Великой охоты Фенриса.' });
  objects.push(pTech, pSkit, pMarine, pPilot, pCapt);
  /* --- оружие (skillMod: −1 точнее, +1 хуже) --- */
  const wBolt = obj('weapon', 'Болтер', { points: 0, range: 24, modes: [{ name: 'Стандарт', A: 2, S: 4, AP: 0, D: 1, range: 24, type: 'Rapid Fire 1', skillMod: 0, keywords: [{ name: 'Rapid Fire', param: 1 }] }],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 1)] });
  const wMCBolt = obj('weapon', 'Мастер-крафт болтган', { folder: 'Адептус Астартес', points: 5, range: 24, modes: [{ name: 'Стандарт', A: 2, S: 4, AP: -1, D: 2, range: 24, type: 'Rapid Fire 1', skillMod: -1, keywords: [{ name: 'Rapid Fire', param: 1 }] }],
    text: 'Точное оружие: модификатор BS −1.', grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 2)] });
  const wPistol = obj('weapon', 'Болт-пистолет', { points: 0, range: 12, modes: [{ name: 'Стандарт', A: 1, S: 4, AP: 0, D: 1, range: 12, type: 'Pistol 1', skillMod: 0, keywords: [] }] });
  const wPlasma = obj('weapon', 'Плазма-ган', { points: 10, range: 24, modes: [
    { name: 'Стандарт', A: 1, S: 7, AP: -2, D: 1, range: 24, type: 'Rapid Fire 1', skillMod: 0, keywords: [{ name: 'Rapid Fire', param: 1 }] },
    { name: 'Перегрев', A: 1, S: 8, AP: -3, D: 2, range: 24, type: 'Rapid Fire 1', skillMod: 0, keywords: [{ name: 'Hazardous' }, { name: 'Пробитие', param: 1 }] } ],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 1)] });
  const wSword = obj('weapon', 'Силовой меч', { points: 5, range: 'ББ', modes: [{ name: 'Стандарт', A: 3, S: 5, AP: -2, D: 1, range: 'ББ', type: 'Melee', skillMod: 0, keywords: [] }],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 1)] });
  const wRelic = obj('weapon', 'Реликтовый клинок', { folder: 'Космические Волки', points: 15, range: 'ББ', modes: [{ name: 'Стандарт', A: 4, S: 7, AP: -3, D: 2, range: 'ББ', type: 'Melee', skillMod: -1, keywords: [{ name: 'Devastating Wounds' }] }],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 1)] });
  const wHammer = obj('weapon', 'Двуручный молот', { points: 15, twoHanded: true, range: 'ББ', modes: [{ name: 'Стандарт', A: 2, S: 8, AP: -1, D: 3, range: 'ББ', type: 'Melee', skillMod: 1, keywords: [{ name: 'Devastating Wounds' }] }],
    text: 'Двуручное: занимает обе руки. Не берётся телом с кибер-конечностью.' });
  const wCannon = obj('weapon', 'Штурмовая пушка', { points: 25, twoHanded: true, range: 24, modes: [{ name: 'Стандарт', A: 6, S: 6, AP: -1, D: 1, range: 24, type: 'Heavy 6', skillMod: 1, keywords: [{ name: 'Неточное', param: 1 }] }],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 2)] });
  objects.push(wBolt, wMCBolt, wPistol, wPlasma, wSword, wRelic, wHammer, wCannon);
  objects.push(aStr, aHit, aAngels, aIron, aRites);
  /* --- броня и предметы --- */
  const iHelmet = obj('item', 'Шлем ауспекс', { itemKind: 'armor', points: 5, excludeGroup: 'head', text: '+2 к броне участка, куда надет (голова). Имеет слот модификации.',
    mods: [mkMod('stat:AR_ZONE', 'add', 2)], grantsSlots: [grant('mod', 'Мод брони', ['armormod'], 1)] });
  const iHood = obj('item', 'Капюшон', { itemKind: 'armor', points: 2, excludeGroup: 'head', text: 'Альтернатива шлему (та же группа «head»).', mods: [mkMod('stat:AR_ZONE', 'add', 1)] });
  const iCarapace = obj('item', 'Карапакс', { itemKind: 'armor', points: 4, text: 'Нагрудная броня: +2 к броне участка. Два слота под пластины.',
    mods: [mkMod('stat:AR_ZONE', 'add', 2)], grantsSlots: [grant('mod', 'Мод брони', ['armormod'], 2)] });
  const iGreaves = obj('item', 'Боевые поножи', { itemKind: 'armor', points: 3, text: '+2 к броне ног.', mods: [mkMod('stat:AR_ZONE', 'add', 2)] });
  const iArm = obj('item', 'Кибер-рука', { itemKind: 'cyberlimb', points: 20, keywords: [{ name: 'Кибернетика' }, { name: 'Кибер-конечность' }],
    text: 'SET Сила = 8. Порождает слот оружия и имплант-слот этой руки. Двуручное оружие телом с такой рукой не берётся.',
    mods: [mkMod('stat:S', 'set', 8)], grantAbilities: [aStr.id],
    grantsSlots: [grant('weapon', 'Оружие руки', ['weapon'], 1), grant('implant', 'Имплант руки', ['implant'], 1)] });
  const iImplant = obj('item', 'Миоусилитель', { itemKind: 'implant', points: 8, keywords: [{ name: 'Кибернетика' }], text: '+1 Сила, только в имплант-слот руки.', mods: [mkMod('stat:S', 'add', 1, 'zone:arm')] });
  const iJump = obj('item', 'Прыжковый ранец', { itemKind: 'gear', points: 10, keywords: [{ name: 'Прыжковый ранец' }], text: 'Движение 12", полёт и прыжок.', mods: [mkMod('stat:M', 'set', 12)] });
  /* --- модификации --- */
  const mPlate = obj('item', 'Керамитовая пластина', { itemKind: 'armormod', modFor: 'armor', points: 3, text: '+1 к броне участка, в слот которого установлена.', mods: [mkMod('stat:AR_ZONE', 'add', 1)] });
  const mSeal = obj('item', 'Герметичные стыки', { itemKind: 'armormod', modFor: 'armor', points: 2, text: '+1 к броне участка и защита от вакуума.', mods: [mkMod('stat:AR_ZONE', 'add', 1)] });
  const mScope = obj('item', 'Оптический прицел', { itemKind: 'weaponmod', modFor: 'weapon', points: 5, text: 'Модификатор точности оружия −1 (попасть легче).', mods: [mkMod('weapon:skill', 'add', -1, 'weapon:self')] });
  const mHeavy = obj('item', 'Утяжелённый ствол', { itemKind: 'weaponmod', modFor: 'weapon', points: 4, text: '+1 Сила оружия, но модификатор точности +1.', mods: [mkMod('stat:S', 'add', 1, 'weapon:self'), mkMod('weapon:skill', 'add', 1, 'weapon:self')] });
  const mMag = obj('item', 'Расширенный магазин', { itemKind: 'weaponmod', modFor: 'weapon', points: 3, text: '+1 атака этого оружия.', mods: [mkMod('stat:A', 'add', 1, 'weapon:self')] });
  const mServo = obj('item', 'Усиленные сервоприводы', { itemKind: 'suitmod', modFor: 'suit', points: 8, text: '+1 Сила и +1 Движение носителя костюма.', mods: [mkMod('stat:S', 'add', 1), mkMod('stat:M', 'add', 1)] });
  const mTarget = obj('item', 'Целевой сопроцессор', { itemKind: 'suitmod', modFor: 'suit', points: 12, text: 'Модификатор точности всего оружия носителя −1.', mods: [mkMod('weapon:skill', 'add', -1)] });
  const mReactor = obj('item', 'Дополнительный реактор', { itemKind: 'suitmod', modFor: 'suit', points: 6, text: '+1 Рана костюма.', mods: [mkMod('stat:W', 'add', 1)] });
  objects.push(iHelmet, iHood, iCarapace, iGreaves, iArm, iImplant, iJump, mPlate, mSeal, mScope, mHeavy, mMag, mServo, mTarget, mReactor);
  /* --- костюмы: полные комплекты брони (DOLL-10) --- */
  const sPower = obj('item', 'Силовая броня Астартес', { itemKind: 'suit', points: 25, fitsSizes: [2], suppressKinds: ['armor'], excludeGroup: 'suit',
    keywords: [{ name: 'Громоздкий' }],
    text: 'Полный комплект: броня 8/9/8/7 по зонам. Надетая под низом броня не учитывается. Множество слотов под пластины и системы.',
    mods: [...zoneArmor(8, 9, 8, 7)],
    grantsSlots: [grant('mod', 'Система', ['suitmod'], 2), grant('plate', 'Пластина: голова', ['armormod'], 1, 'head'),
      grant('plate', 'Пластина: торс', ['armormod'], 2, 'torso'), grant('plate', 'Пластина: руки', ['armormod'], 1, 'arms'),
      grant('plate', 'Пластина: ноги', ['armormod'], 1, 'legs'), grant('weapon', 'Подвес оружия', ['weapon'], 1)] });
  const sTermi = obj('item', 'Терминаторская броня', { itemKind: 'suit', points: 45, fitsSizes: [2], suppressKinds: ['armor'], forbidKinds: ['armor'], excludeGroup: 'suit',
    keywords: [{ name: 'Терминатор' }, { name: 'Громоздкий' }],
    text: 'Тяжёлый экзоскелет: броня 10/11/10/9, +1 Рана, −1 Движение, инвуль 5+. Под неё вообще нельзя носить броню — снимите заранее.',
    mods: [...zoneArmor(10, 11, 10, 9), mkMod('stat:W', 'add', 1), mkMod('stat:M', 'add', -1), mkMod('stat:INV', 'set', 5)],
    grantsSlots: [grant('mod', 'Система', ['suitmod'], 3), grant('plate', 'Пластина: голова', ['armormod'], 1, 'head'),
      grant('plate', 'Пластина: торс', ['armormod'], 2, 'torso'), grant('plate', 'Пластина: руки', ['armormod'], 2, 'arms'),
      grant('plate', 'Пластина: ноги', ['armormod'], 1, 'legs'), grant('weapon', 'Подвес оружия', ['weapon'], 2)] });
  const sCrisis = obj('item', 'Кризис-костюм XV8', { itemKind: 'suit', points: 60, fitsSizes: [3], suppressKinds: ['armor', 'cyberlimb'], forbidKinds: ['armor'], excludeGroup: 'suit',
    keywords: [{ name: 'Прыжковый ранец' }, { name: 'Громоздкий' }],
    text: 'Боевой костюм Тау: только для пилота (размер 3). M 10, T 5, W 6, S 5, броня 9/10/9/9, три подвеса оружия.',
    mods: [...zoneArmor(9, 10, 9, 9), mkMod('stat:M', 'set', 10), mkMod('stat:T', 'set', 5), mkMod('stat:W', 'set', 6), mkMod('stat:S', 'set', 5)],
    grantsSlots: [grant('weapon', 'Подвес оружия', ['weapon'], 3), grant('mod', 'Система', ['suitmod'], 3),
      grant('plate', 'Пластина: торс', ['armormod'], 2, 'torso'), grant('plate', 'Пластина: ноги', ['armormod'], 1, 'legs')] });
  objects.push(sPower, sTermi, sCrisis);
  /* --- куклы (DOLL-02) --- */
  const dolls = [
    { id: 'doll-humanoid', name: 'Гуманоид', kind: 'body', zones: [
      { id: 'head#1', label: 'Голова', accepts: ['armor'], capacity: 1, excludeGroup: 'head', hitZone: 'head' },
      { id: 'torso#1', label: 'Торс', accepts: ['armor'], capacity: 1, hitZone: 'torso' },
      { id: 'arm#1', label: 'Рука 1', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#2', label: 'Рука 2', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'leg#1', label: 'Нога 1', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'legs' },
      { id: 'leg#2', label: 'Нога 2', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'legs' },
      { id: 'pouch#1', label: 'Подсумки', accepts: ['gear'], capacity: 2, hitZone: '' } ] },
    { id: 'doll-cyber', name: 'Кибернетика', kind: 'cyber', zones: [
      { id: 'arm#3', label: 'Рука 3 (доп.)', accepts: ['implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'implant#1', label: 'Корпусный имплант', accepts: ['implant'], capacity: 1, hitZone: 'torso' },
      { id: 'implant#2', label: 'Нейроимплант', accepts: ['implant'], capacity: 1, hitZone: 'head' } ] },
    { id: 'doll-gear', name: 'Снаряжение', kind: 'gear', zones: [
      { id: 'gear#1', label: 'Подвес', accepts: ['gear'], capacity: 2, hitZone: '' },
      { id: 'gear#2', label: 'Рюкзак', accepts: ['gear', 'weapon'], capacity: 1, hitZone: 'torso' } ] },
    { id: 'doll-suit', name: 'Костюм', kind: 'suit', zones: [
      { id: 'suit#1', label: 'Костюм / экзоскелет', accepts: ['suit'], capacity: 1, excludeGroup: 'suit', hitZone: '' },
      { id: 'power#1', label: 'Ранец / питание', accepts: ['gear', 'suitmod'], capacity: 1, hitZone: 'torso' } ] },
  ];
  const P = { schemaVersion: 2, name: '40k-mod', statDefs, sheetLayout: { ...Core.defaultSheetLayout(), statOrder },
    rules: { rollCaps: { hit: 1, wound: 1, save: 1 }, maxDepth: 4, hitLoc: Core.defaultHitRules() },
    keywords, objects, dolls, characters: [], roster: { charIds: [], limits: { points: 500, maxChars: 6, maxDup: 3 } }, savedViews: [] };
  /* --- демо 1: техножрец с кибер-рукой №3 --- */
  const ch = { id: Core.uid(), name: 'Магос Каль-7', profileId: pTech.id, dolls: dolls.map(d => Core.instDoll(d.id, d)) };
  Core.equip(P, ch, 0, 'head#1', iHelmet);
  Core.equip(P, ch, 0, 'head#1.mod#1', mPlate);
  Core.equip(P, ch, 0, 'arm#1', wBolt);
  Core.equip(P, ch, 0, 'arm#1.mod#1', mScope);
  Core.equip(P, ch, 0, 'torso#1', iCarapace);
  Core.equip(P, ch, 0, 'leg#1', iGreaves);
  Core.equip(P, ch, 1, 'arm#3', iArm);
  Core.equip(P, ch, 1, 'arm#3.weapon#1', wSword);
  Core.equip(P, ch, 1, 'arm#3.implant#1', iImplant);
  ch.dolls[0].traits = [{ kind: 'kw', name: 'Feel No Pain', param: 5 }];
  /* --- демо 2: капитан в силовой броне --- */
  const ch2 = { id: Core.uid(), name: 'Капитан Хьялмар', profileId: pCapt.id, dolls: dolls.map(d => Core.instDoll(d.id, d)) };
  Core.equip(P, ch2, 3, 'suit#1', sPower);
  Core.equip(P, ch2, 3, 'suit#1.mod#1', mTarget);
  Core.equip(P, ch2, 3, 'suit#1.plate#2', mPlate);
  Core.equip(P, ch2, 0, 'arm#1', wMCBolt);
  Core.equip(P, ch2, 0, 'arm#2', wRelic);
  Core.equip(P, ch2, 0, 'torso#1', iCarapace); // под костюмом не учитывается
  ch2.dolls[0].traits = [{ kind: 'ability', id: aRites.id }];
  P.characters = [ch, ch2];
  P.roster.charIds = [ch.id, ch2.id];
  return Core.migrate(P);
}
