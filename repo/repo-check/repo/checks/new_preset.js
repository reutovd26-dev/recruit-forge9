function presetPack() {
  const statDefs = {
    M:  { label: 'Движение', direction: 'higherBetter', min: 0, max: 24, suffix: '"' },
    T:  { label: 'Стойкость', direction: 'higherBetter', min: 1, max: 12 },
    W:  { label: 'Раны', direction: 'higherBetter', min: 1, max: 30 },
    Ld: { label: 'Лидерство', direction: 'lowerBetter', min: 4, max: 10 },
    OC: { label: 'Контроль', direction: 'higherBetter', min: 0, max: 20, defaultValue: 1 },
    WS: { label: 'Ближ. бой', direction: 'lowerBetter', min: 2, max: 6 },
    BS: { label: 'Стрельба', direction: 'lowerBetter', min: 2, max: 6 },
    S:  { label: 'Сила', direction: 'higherBetter', min: 1, max: 20 },
    A:  { label: 'Атаки', direction: 'higherBetter', min: 0, max: 20, defaultValue: 3 },
    INV:{ label: 'Инвул.', direction: 'lowerBetter', min: 0, max: 7, defaultValue: 0, zeroText: '—' },
    BASE:{ label: 'База', direction: 'higherBetter', format: 'text', defaultValue: '32mm' },
    ...Core.armorStatDefs(),
  };
  const statOrder = ['M','T','W','Ld','OC','WS','BS','S','A','INV','BASE'];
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
    kw('Полёт', ['Fly'], [], 'Модель может перемещаться через препятствия и модели как при полёте.', []),
    kw('Глубокий удар', ['Deep Strike'], [], 'Модель может прибыть из резерва глубоким ударом.', []),
    kw('Инфильтрация', ['Infiltrators'], [], 'Модель разворачивается вне стандартной зоны развёртывания.', []),
    kw('Разведчики', ['Scouts'], ['X'], 'Перед первым ходом модель может совершить разведывательное перемещение X".', []),
    kw('Псайкер', ['Psyker'], [], 'Модель может использовать психические силы.', []),
    kw('Лидер', ['Leader'], [], 'Модель может присоединяться к отрядам телохранителей.', []),
    kw('Телохранитель', ['Bodyguard'], [], 'Отряд может принимать присоединённых персонажей.', []),
    kw('Тяжёлое', ['Heavy'], [], 'Оружие получает +1 к попаданию, если носитель оставался неподвижным.', []),
    kw('Штурмовое', ['Assault'], [], 'Оружие можно использовать после продвижения.', []),
    kw('Пистолет', ['Pistol'], [], 'Оружие можно использовать в ближнем бою как пистолет.', []),
    kw('Дредноут', ['Dreadnought'], [], 'Модель — пилотируемый боевой скафандр/шасси.', []),
    kw('Боевой костюм', ['Battlesuit'], [], 'Модель — боевой костюм Тау или аналогичный экзоскелет.', []),
    kw('Рой', ['Swarm'], [], 'Модель представляет множество мелких существ.', []),
    kw('Техника', ['Vehicle'], [], 'Модель — техника или шасси.', []),
  ];
  const mkMod = (target, op, value, scope, cond, priority) => ({ target, op, value, scope: scope || 'profile', cond: cond || '', stack: 'stack', priority: priority || 0 });
  const obj = (type, name, extra) => Object.assign({ id: Core.uid(), type, name, folder: '', keywords: [], mods: [], points: 0, text: '', deleted: false }, extra);
  const zoneArmor = (h, t, a, l) => [mkMod('stat:AR_HEAD', 'set', h), mkMod('stat:AR_TORSO', 'set', t), mkMod('stat:AR_ARMS', 'set', a), mkMod('stat:AR_LEGS', 'set', l)];
  const grant = (kind, label, accepts, capacity, hitZone, extra) => Object.assign({ kind, label, accepts, capacity: capacity || 1, hitZone: hitZone || '', excludeGroup: '' }, extra || {});
  const objects = [];

  /* --- профили рас/моделей: врождённой брони нет --- */
  const prof = (name, folder, points, size, stats, kws, faction, text, extra) => obj('profile', name, Object.assign({ folder, points, size, stats, keywords: kws.map(n => ({ name: n })), factionKeywords: faction.map(n => ({ name: n })), text: text || '' }, extra || {}));
  const pTech = prof('Техножрец', 'Механикус', 65, 1, { M: 6, WS: 4, BS: 3, S: 4, T: 4, W: 4, A: 3, Ld: 7, INV: 5, BASE: '32mm', OC: 1 }, ['Пехота', 'Механикус', 'Кибернетика'], ['Империум', 'Адептус Механикус'], 'Служитель Омниссии. Врождённой брони нет — только надетая.');
  const pSkit = prof('Скитарий-рейнджер', 'Механикус', 8, 1, { M: 6, WS: 4, BS: 3, S: 3, T: 3, W: 1, A: 2, Ld: 7, INV: 0, BASE: '32mm', OC: 2 }, ['Пехота', 'Кибернетика'], ['Империум', 'Адептус Механикус']);
  const pSkitV = prof('Скитарий-вангард', 'Механикус', 9, 1, { M: 6, WS: 4, BS: 4, S: 3, T: 3, W: 1, A: 2, Ld: 7, INV: 5, BASE: '32mm', OC: 2 }, ['Пехота', 'Кибернетика'], ['Империум', 'Адептус Механикус']);
  const pMarine = prof('Десантник', 'Адептус Астартес', 18, 2, { M: 6, WS: 3, BS: 3, S: 4, T: 4, W: 2, A: 3, Ld: 6, INV: 0, BASE: '32mm', OC: 1 }, ['Пехота'], ['Империум', 'Адептус Астартес']);
  const pInter = prof('Интерцессор', 'Адептус Астартес', 20, 2, { M: 6, WS: 3, BS: 3, S: 4, T: 4, W: 2, A: 3, Ld: 6, INV: 0, BASE: '32mm', OC: 2 }, ['Пехота'], ['Империум', 'Адептус Астартес']);
  const pAssault = prof('Штурмовой интерцессор', 'Адептус Астартес', 19, 2, { M: 12, WS: 3, BS: 3, S: 4, T: 4, W: 2, A: 4, Ld: 6, INV: 0, BASE: '32mm', OC: 1 }, ['Пехота', 'Прыжковый ранец', 'Полёт'], ['Империум', 'Адептус Астартес']);
  const pTermi = prof('Терминатор', 'Адептус Астартес', 35, 2, { M: 5, WS: 3, BS: 3, S: 4, T: 5, W: 3, A: 3, Ld: 6, INV: 5, BASE: '40mm', OC: 1 }, ['Пехота', 'Терминатор'], ['Империум', 'Адептус Астартес']);
  const pCapt = prof('Капитан Космических Волков', 'Космические Волки', 85, 2, { M: 6, WS: 2, BS: 2, S: 4, T: 4, W: 5, A: 4, Ld: 9, INV: 0, BASE: '32mm', OC: 1 }, ['Пехота', 'Персонаж', 'Капитан', 'Лидер'], ['Империум', 'Адептус Астартес', 'Космические Волки'], 'Ветеран Великой охоты Фенриса.', { loadout: 'Болт-пистолет; мастер-крафт болтган; реликтовый клинок.', wargearOptions: 'Может заменить болтган на комби-оружие или взять прыжковый ранец.', upgrades: 'Chapter Command: Chapter Master +35.' });
  const pWolf = prof('Волк-страж', 'Космические Волки', 30, 2, { M: 6, WS: 3, BS: 3, S: 4, T: 4, W: 3, A: 3, Ld: 7, INV: 0, BASE: '40mm', OC: 1 }, ['Пехота'], ['Империум', 'Адептус Астартес', 'Космические Волки']);
  const pPilot = prof('Пилот кризиса', 'Тау', 30, 3, { M: 8, WS: 5, BS: 4, S: 4, T: 3, W: 3, A: 2, Ld: 8, INV: 0, BASE: '60mm', OC: 1 }, ['Пехота'], ['Империя Тау'], 'Пилот боевого костюма: без костюма почти беспомощен.');
  const pFire = prof('Огневой воин Тау', 'Тау', 9, 1, { M: 6, WS: 5, BS: 4, S: 3, T: 3, W: 1, A: 1, Ld: 8, INV: 0, BASE: '28mm', OC: 2 }, ['Пехота'], ['Империя Тау']);
  const pPath = prof('Следопыт Тау', 'Тау', 10, 1, { M: 7, WS: 5, BS: 3, S: 3, T: 3, W: 1, A: 1, Ld: 8, INV: 0, BASE: '28mm', OC: 1 }, ['Пехота', 'Инфильтрация', 'Разведчики'], ['Империя Тау']);
  const pOrk = prof('Орк-бой', 'Орки', 7, 2, { M: 5, WS: 3, BS: 5, S: 4, T: 5, W: 1, A: 2, Ld: 7, INV: 0, BASE: '32mm', OC: 2 }, ['Пехота'], ['Орки']);
  const pOrkNob = prof('Орк-мастер', 'Орки', 22, 2, { M: 5, WS: 3, BS: 5, S: 5, T: 5, W: 3, A: 4, Ld: 6, INV: 0, BASE: '40mm', OC: 1 }, ['Пехота', 'Персонаж'], ['Орки']);
  const pGuard = prof('Гвардеец Империума', 'Астра Милитарум', 6, 1, { M: 6, WS: 4, BS: 4, S: 3, T: 3, W: 1, A: 1, Ld: 7, INV: 0, BASE: '25mm', OC: 2 }, ['Пехота'], ['Империум', 'Астра Милитарум']);
  const pCommissar = prof('Комиссар', 'Астра Милитарум', 25, 1, { M: 6, WS: 3, BS: 3, S: 3, T: 3, W: 3, A: 3, Ld: 9, INV: 0, BASE: '25mm', OC: 1 }, ['Пехота', 'Персонаж', 'Лидер'], ['Империум', 'Астра Милитарум']);
  const pEldar = prof('Эльдар-страж', 'Аeldari', 11, 1, { M: 7, WS: 3, BS: 3, S: 3, T: 3, W: 1, A: 1, Ld: 8, INV: 0, BASE: '28mm', OC: 2 }, ['Пехота'], ['Аeldari']);
  const pNecron = prof('Некрон-воин', 'Некроны', 12, 1, { M: 5, WS: 4, BS: 4, S: 4, T: 4, W: 1, A: 1, Ld: 10, INV: 0, BASE: '32mm', OC: 2 }, ['Пехота'], ['Некроны']);
  const pTyranid = prof('Тиранид-воин', 'Тираниды', 30, 2, { M: 6, WS: 3, BS: 4, S: 5, T: 5, W: 3, A: 4, Ld: 8, INV: 0, BASE: '50mm', OC: 1 }, ['Пехота'], ['Тираниды']);
  const pServitor = prof('Сервитор', 'Механикус', 5, 1, { M: 5, WS: 5, BS: 5, S: 3, T: 3, W: 1, A: 1, Ld: 8, INV: 0, BASE: '40mm', OC: 0 }, ['Пехота', 'Кибернетика'], ['Империум', 'Адептус Механикус']);
  const pDreadPilot = prof('Пилот дредноута', 'Адептус Астартес', 40, 3, { M: 6, WS: 3, BS: 3, S: 6, T: 6, W: 6, A: 4, Ld: 6, INV: 0, BASE: '60mm', OC: 1 }, ['Пехота', 'Дредноут'], ['Империум', 'Адептус Астартес'], 'Пилот боевого скафандра; вне шасси использует интерфейс.');
  objects.push(pTech, pSkit, pSkitV, pMarine, pInter, pAssault, pTermi, pCapt, pWolf, pPilot, pFire, pPath, pOrk, pOrkNob, pGuard, pCommissar, pEldar, pNecron, pTyranid, pServitor, pDreadPilot);

  /* --- способности и спецправила --- */
  const ab = (name, folder, group, text, mods) => obj('ability', name, { folder, group, text, mods: mods || [] });
  const aStr = ab('Благословение Омниссии', 'Механикус', 'unit', '+1 к Силе носителя.', [mkMod('stat:S', 'add', 1)]);
  const aHit = ab('Наводчик', 'Механикус', 'unit', '+2 к броску попадания (кап применяется).', [mkMod('roll:hit', 'add', 2)]);
  const aAngels = ab('Ангелы Смерти', 'Адептус Астартес', 'core', 'Атаки модели имеют [Sustained Hits 1] и [Lethal Hits] против целей без кейворда Монстр/Техника.');
  const aIron = ab('Железный нимб', 'Адептус Астартес', 'unit', 'Модель имеет инвуль 4+.', [mkMod('stat:INV', 'set', 4)]);
  const aRites = ab('Обряды битвы (Аура)', 'Космические Волки', 'aura', 'Пока дружественный отряд Космических Волков в 6" от модели, при атаке этого отряда перебрасывайте бросок попадания 1.');
  const aOath = ab('Клятва момента', 'Адептус Астартес', 'army', 'Выберите цель: атаки по ней получают +1 к ране и пробитию.');
  const aMachine = ab('Дух машины', 'Механикус', 'unit', 'В начале хода восстановите 1 рану технике в 3".');
  const aFly = ab('Манёвровый полёт', 'Тау', 'unit', 'Модель может перемещаться через препятствия при полёте.', [mkMod('stat:M', 'add', 2)]);
  const aWaaagh = ab('Waaagh!', 'Орки', 'army', 'Орки получают +1 к атакам в ближнем бою в раунд Waaagh!.');
  const aPsy = ab('Психический барьер', 'Аeldari', 'unit', 'Модель получает инвуль 5+ против психических атак.', [mkMod('stat:INV', 'set', 5)]);
  const aRegen = ab('Регенерация', 'Тираниды', 'unit', 'В начале хода восстановите D3 ран.', []);
  const aNecron = ab('Протокол реанимации', 'Некроны', 'unit', 'После уничтожения модель может вернуться с 1 раной на 4+.', []);
  const aCommissar = ab('Расстрел за трусость', 'Астра Милитарум', 'aura', 'Отряд в 6" автоматически проходит проверку морали.', []);
  const aDread = ab('Боевой скафандр', 'Адептус Астартес', 'unit', 'Шасси дредноута: броня считается по зонам костюма, а не пилота.', []);
  objects.push(aStr, aHit, aAngels, aIron, aRites, aOath, aMachine, aFly, aWaaagh, aPsy, aRegen, aNecron, aCommissar, aDread);
  pCapt.abilities = [aAngels.id, aIron.id, aRites.id];
  pTech.abilities = [aMachine.id];
  pCommissar.abilities = [aCommissar.id];
  pDreadPilot.abilities = [aDread.id];

  /* --- оружие: Hit — модификатор точности, не WS/BS модели --- */
  const weapon = (name, folder, points, range, type, A, S, AP, D, hit, kws, twoHanded, modSlots) => obj('weapon', name, { folder, points, range, twoHanded: !!twoHanded,
    modes: [{ name: 'Стандарт', A, S, AP, D, range, type, skillMod: hit || 0, keywords: (kws || []).map(k => typeof k === 'string' ? { name: k } : k) }],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], modSlots == null ? 1 : modSlots)] });
  const wBolt = weapon('Болтер', 'Адептус Астартес', 0, 24, 'Rapid Fire 1', 2, 4, 0, 1, 0, [{ name: 'Rapid Fire', param: 1 }]);
  const wMCBolt = weapon('Мастер-крафт болтган', 'Адептус Астартес', 5, 24, 'Rapid Fire 1', 2, 4, -1, 2, -1, [{ name: 'Rapid Fire', param: 1 }]);
  const wPistol = weapon('Болт-пистолет', 'Адептус Астартес', 0, 12, 'Pistol 1', 1, 4, 0, 1, 0, ['Пистолет']);
  const wPlasma = obj('weapon', 'Плазма-ган', { folder: 'Адептус Астартес', points: 10, range: 24, modes: [
    { name: 'Стандарт', A: 1, S: 7, AP: -2, D: 1, range: 24, type: 'Rapid Fire 1', skillMod: 0, keywords: [{ name: 'Rapid Fire', param: 1 }] },
    { name: 'Перегрев', A: 1, S: 8, AP: -3, D: 2, range: 24, type: 'Rapid Fire 1', skillMod: 0, keywords: [{ name: 'Hazardous' }, { name: 'Пробитие', param: 1 }] } ],
    grantsSlots: [grant('mod', 'Модификация', ['weaponmod'], 2)] });
  const wSword = weapon('Силовой меч', 'Адептус Астартес', 5, 'ББ', 'Melee', 3, 5, -2, 1, 0, []);
  const wRelic = weapon('Реликтовый клинок', 'Космические Волки', 15, 'ББ', 'Melee', 4, 7, -3, 2, -1, ['Devastating Wounds']);
  const wHammer = weapon('Двуручный молот', 'Адептус Астартес', 15, 'ББ', 'Melee', 2, 8, -1, 3, 1, ['Devastating Wounds'], true);
  const wCannon = weapon('Штурмовая пушка', 'Адептус Астартес', 25, 24, 'Heavy 6', 6, 6, -1, 1, 1, [{ name: 'Неточное', param: 1 }], true, 2);
  const wLasgun = weapon('Лазган', 'Астра Милитарум', 0, 24, 'Rapid Fire 1', 1, 3, 0, 1, 0, [{ name: 'Rapid Fire', param: 1 }]);
  const wAutocannon = weapon('Автопушка', 'Астра Милитарум', 10, 48, 'Heavy 2', 2, 9, -1, 3, 0, ['Тяжёлое'], true);
  const wHeavyBolter = weapon('Тяжёлый болтер', 'Адептус Астартес', 10, 36, 'Heavy 3', 3, 5, -1, 2, 0, ['Тяжёлое'], true);
  const wPlasmaPistol = weapon('Плазма-пистолет', 'Адептус Астартес', 5, 12, 'Pistol 1', 1, 7, -2, 1, 0, ['Пистолет', 'Hazardous']);
  const wMelta = weapon('Мельта-ган', 'Адептус Астартес', 10, 12, 'Rapid Fire 1', 1, 9, -4, 'D6', 0, [{ name: 'Rapid Fire', param: 1 }]);
  const wFlamer = weapon('Огнемёт', 'Адептус Астартес', 5, 12, 'Torrent', 'D6', 4, 0, 1, 0, ['Torrent']);
  const wSniper = weapon('Снайперская винтовка', 'Астра Милитарум', 8, 36, 'Heavy 1', 1, 4, 0, 2, -1, ['Тяжёлое', { name: 'Точное', param: 1 }]);
  const wLauncher = weapon('Ракетная установка', 'Астра Милитарум', 15, 48, 'Heavy 1', 1, 9, -2, 'D6', 0, ['Тяжёлое', { name: 'Blast' }], true);
  const wChainaxe = weapon('Цепной топор', 'Орки', 3, 'ББ', 'Melee', 3, 5, -1, 1, 0, []);
  const wPowerFist = weapon('Силовой кулак', 'Адептус Астартес', 10, 'ББ', 'Melee', 2, 8, -2, 2, 1, []);
  const wThunderHammer = weapon('Громовой молот', 'Адептус Астартес', 15, 'ББ', 'Melee', 2, 8, -2, 3, 1, ['Devastating Wounds'], true);
  const wTermiHammer = weapon('Молот терминатора', 'Адептус Астартес', 12, 'ББ', 'Melee', 3, 8, -2, 3, 1, [], true);
  const wImpulse = weapon('Импульсная винтовка', 'Тау', 0, 30, 'Rapid Fire 1', 2, 5, 0, 1, 0, [{ name: 'Rapid Fire', param: 1 }]);
  const wIon = weapon('Ионная винтовка', 'Тау', 8, 30, 'Heavy 3', 3, 7, -1, 2, 0, ['Тяжёлое']);
  const wRail = weapon('Рельсотрон', 'Тау', 20, 60, 'Heavy 1', 1, 12, -4, 'D6+3', 0, ['Тяжёлое', { name: 'Точное', param: 1 }], true);
  const wCrisisBlaster = weapon('Бластер кризиса', 'Тау', 12, 18, 'Assault 3', 3, 8, -2, 2, 0, ['Штурмовое']);
  const wOrkShoota = weapon('Оркская пушка', 'Орки', 0, 18, 'Assault 2', 2, 4, 0, 1, 1, ['Штурмовое', { name: 'Неточное', param: 1 }]);
  const wChoppa = weapon('Чоппа', 'Орки', 0, 'ББ', 'Melee', 3, 4, 0, 1, 0, []);
  const wDakka = weapon('Дакка-пушка', 'Орки', 12, 24, 'Heavy 6', 6, 5, -1, 1, 1, ['Тяжёлое', { name: 'Неточное', param: 1 }], true);
  const wShuriken = weapon('Сюрикен-катапульта', 'Аeldari', 0, 24, 'Assault 2', 2, 4, -1, 1, 0, ['Штурмовое']);
  const wGauss = weapon('Гаусс-флайер', 'Некроны', 0, 24, 'Rapid Fire 1', 1, 4, -1, 1, 0, [{ name: 'Rapid Fire', param: 1 }]);
  const wTyranidClaws = weapon('Когти тиранида', 'Тираниды', 0, 'ББ', 'Melee', 4, 5, -1, 1, 0, []);
  const wServoArm = weapon('Серво-рука', 'Механикус', 5, 'ББ', 'Melee', 1, 6, -1, 2, 1, []);
  objects.push(wBolt, wMCBolt, wPistol, wPlasma, wSword, wRelic, wHammer, wCannon, wLasgun, wAutocannon, wHeavyBolter, wPlasmaPistol, wMelta, wFlamer, wSniper, wLauncher, wChainaxe, wPowerFist, wThunderHammer, wTermiHammer, wImpulse, wIon, wRail, wCrisisBlaster, wOrkShoota, wChoppa, wDakka, wShuriken, wGauss, wTyranidClaws, wServoArm);

  /* --- броня и предметы: порог зоны, 0 = нет брони --- */
  const armor = (name, folder, points, threshold, slots, exclude, text) => obj('item', name, { itemKind: 'armor', folder, points, excludeGroup: exclude || '', text: text || ('Порог брони участка ' + threshold + '+ на 2D6. Слотов модификаций: ' + (slots || 0) + '.'),
    mods: [mkMod('stat:AR_ZONE', 'set', threshold)], grantsSlots: slots ? [grant('mod', 'Мод брони', ['armormod'], slots)] : [] });
  const iHelmet = armor('Шлем ауспекс', 'Механикус', 5, 7, 1, 'head', 'Шлем с ауспексом: порог брони головы 7+. Имеет слот модификации.');
  const iHood = armor('Капюшон', 'Механикус', 2, 9, 0, 'head', 'Альтернатива шлему: лёгкая защита головы 9+.');
  const iCarapace = armor('Карапакс', 'Астра Милитарум', 4, 6, 2, 'torso', 'Нагрудная броня: порог торса 6+. Два слота под пластины.');
  const iGreaves = armor('Боевые поножи', 'Адептус Астартес', 3, 8, 1, 'legArmor', 'Порог брони ног 8+. Слот под пластину.');
  const iBracers = armor('Наручи астартес', 'Адептус Астартес', 3, 8, 1, 'armArmor', 'Порог брони рук 8+. Слот под пластину.');
  const iMarineHelm = armor('Шлем астартес', 'Адептус Астартес', 4, 6, 1, 'head');
  const iMarinePlate = armor('Нагрудник астартес', 'Адептус Астартес', 6, 5, 2, 'torso');
  const iScoutPlate = armor('Разведывательный доспех', 'Адептус Астартес', 3, 8, 1, 'torso');
  const iOrkPlate = armor('Оркская броня', 'Орки', 3, 8, 1, 'torso');
  const iEldarMesh = armor('Эльдарская сетка', 'Аeldari', 4, 7, 1, 'torso');
  const iNecronShell = armor('Некронский панцирь', 'Некроны', 5, 6, 1, 'torso');
  const iCarapaceTau = armor('Карапакс Тау', 'Тау', 3, 7, 1, 'torso');
  const iField = obj('item', 'Рефракторное поле', { itemKind: 'gear', folder: 'Адептус Астартес', points: 10, text: 'Инвуль 5+ вместо zone-брони, если она хуже.', mods: [mkMod('stat:INV', 'set', 5)] });
  const iRosarius = obj('item', 'Розарий', { itemKind: 'gear', folder: 'Адептус Астартес', points: 8, text: 'Инвуль 4+.', mods: [mkMod('stat:INV', 'set', 4)] });
  const iJump = obj('item', 'Прыжковый ранец', { itemKind: 'gear', folder: 'Адептус Астартес', points: 10, keywords: [{ name: 'Прыжковый ранец' }, { name: 'Полёт' }], text: 'Движение 12", полёт и прыжок.', mods: [mkMod('stat:M', 'set', 12)] });
  const iAuspex = obj('item', 'Ауспекс', { itemKind: 'gear', folder: 'Адептус Астартес', points: 3, text: 'Сенсорный набор: +1 к попаданию по скрытым целям.', mods: [mkMod('roll:hit', 'add', 1)] });
  const iMed = obj('item', 'Меди-пак', { itemKind: 'gear', folder: 'Астра Милитарум', points: 4, text: 'Feel No Pain 6+ для отряда.', keywords: [{ name: 'Feel No Pain', param: 6 }] });
  const iCamo = obj('item', 'Камуфляжный плащ', { itemKind: 'gear', folder: 'Астра Милитарум', points: 2, text: 'Модель сложнее выбрать целью на расстоянии.', mods: [mkMod('roll:hit', 'add', -1)] });
  objects.push(iHelmet, iHood, iCarapace, iGreaves, iBracers, iMarineHelm, iMarinePlate, iScoutPlate, iOrkPlate, iEldarMesh, iNecronShell, iCarapaceTau, iField, iRosarius, iJump, iAuspex, iMed, iCamo);

  /* --- кибернетика и импланты --- */
  const cyber = (name, points, part, text, mods, slots) => obj('item', name, { itemKind: 'cyberlimb', limbPart: part, points, keywords: [{ name: 'Кибернетика' }, { name: 'Кибер-конечность' }], text, mods: mods || [], grantsSlots: slots || [] });
  const iArm = cyber('Кибер-рука', 20, 'arm', 'SET Сила = 8. Порождает слот оружия и имплант-слот этой руки. Двуручное оружие телом с такой рукой не берётся.', [mkMod('stat:S', 'set', 8), mkMod('stat:S', 'add', 1)], [grant('weapon', 'Оружие руки', ['weapon'], 1), grant('implant', 'Имплант руки', ['implant'], 1)]);
  const iArmHeavy = cyber('Тяжёлая кибер-рука', 28, 'arm', 'SET Сила = 10, но Hit оружия руки +1.', [mkMod('stat:S', 'set', 10), mkMod('weapon:skill', 'add', 1, 'zone:arm')], [grant('weapon', 'Оружие руки', ['weapon'], 1), grant('mod', 'Мод оружия руки', ['weaponmod'], 1)]);
  const iArmPrecision = cyber('Прецизионная кибер-рука', 24, 'arm', 'SET Сила = 7, Hit оружия руки −1.', [mkMod('stat:S', 'set', 7), mkMod('weapon:skill', 'add', -1, 'zone:arm')], [grant('weapon', 'Оружие руки', ['weapon'], 1), grant('mod', 'Мод оружия руки', ['weaponmod'], 1)]);
  const iLeg = cyber('Кибер-нога', 15, 'leg', 'Движение +1 и слот импланта ноги.', [mkMod('stat:M', 'add', 1)], [grant('implant', 'Имплант ноги', ['implant'], 1)]);
  const iImplant = obj('item', 'Миоусилитель', { itemKind: 'implant', folder: 'Механикус', points: 8, keywords: [{ name: 'Кибернетика' }], text: '+1 Сила, только в имплант-слот руки.', mods: [mkMod('stat:S', 'add', 1, 'zone:arm')] });
  const iNeuro = obj('item', 'Нейроимплант', { itemKind: 'implant', folder: 'Механикус', points: 10, keywords: [{ name: 'Кибернетика' }], text: 'BS −1 (лучше) и +1 к попаданию.', mods: [mkMod('stat:BS', 'improve', 1), mkMod('roll:hit', 'add', 1)] });
  const iDermal = obj('item', 'Подкожная броня', { itemKind: 'implant', folder: 'Механикус', points: 6, keywords: [{ name: 'Кибернетика' }], text: 'Улучшает броню торса на 1, если торс уже защищён.', mods: [mkMod('stat:AR_TORSO', 'improve', 1)] });
  const iServoHarness = obj('item', 'Серво-упряжь', { itemKind: 'implant', folder: 'Механикус', points: 12, keywords: [{ name: 'Кибернетика' }], text: 'Дополнительная серво-рука.', grantsSlots: [grant('weapon', 'Серво-рука', ['weapon'], 1, '', { tags: ['hand', 'hardpoint'] })] });
  objects.push(iArm, iArmHeavy, iArmPrecision, iLeg, iImplant, iNeuro, iDermal, iServoHarness);
  iArm.grantAbilities = [aStr.id];

  /* --- модификации оружия / брони / костюмов --- */
  const mod = (name, kind, modFor, points, text, mods) => obj('item', name, { itemKind: kind, modFor, points, text, mods });
  const mPlate = mod('Керамитовая пластина', 'armormod', 'armor', 3, 'Улучшает броню участка на 1 (порог −1).', [mkMod('stat:AR_ZONE', 'improve', 1)]);
  const mSeal = mod('Герметичные стыки', 'armormod', 'armor', 2, 'Улучшает броню участка на 1 и защита от вакуума.', [mkMod('stat:AR_ZONE', 'improve', 1)]);
  const mAdamant = mod('Адамантиевая вставка', 'armormod', 'armor', 5, 'Улучшает броню участка на 2.', [mkMod('stat:AR_ZONE', 'improve', 2)]);
  const mReactive = mod('Реактивная броня', 'armormod', 'armor', 4, 'Улучшает броню участка на 1, но движение −1.', [mkMod('stat:AR_ZONE', 'improve', 1), mkMod('stat:M', 'add', -1)]);
  const mCamoArmor = mod('Камуфляжное покрытие', 'armormod', 'armor', 2, 'Броня участка +1 к порогу, но врагу сложнее попасть.', [mkMod('stat:AR_ZONE', 'worsen', 1), mkMod('roll:hit', 'add', -1)]);
  const mScope = mod('Оптический прицел', 'weaponmod', 'weapon', 5, 'Hit оружия −1 (попасть легче).', [mkMod('weapon:skill', 'add', -1, 'weapon:self')]);
  const mHeavy = mod('Утяжелённый ствол', 'weaponmod', 'weapon', 4, '+1 Сила оружия, но Hit +1.', [mkMod('stat:S', 'add', 1, 'weapon:self'), mkMod('weapon:skill', 'add', 1, 'weapon:self')]);
  const mMag = mod('Расширенный магазин', 'weaponmod', 'weapon', 3, '+1 атака этого оружия.', [mkMod('stat:A', 'add', 1, 'weapon:self')]);
  const mSuppressor = mod('Глушитель', 'weaponmod', 'weapon', 2, 'Hit −1, дальность −6".', [mkMod('weapon:skill', 'add', -1, 'weapon:self'), mkMod('stat:range', 'add', -6, 'weapon:self')]);
  const mCooling = mod('Охлаждающий кожух', 'weaponmod', 'weapon', 4, 'Снимает Hazardous у плазмы.', []);
  const mOvercharge = mod('Перегрузка конденсаторов', 'weaponmod', 'weapon', 6, '+1 S и +1 AP, но Hazardous.', [mkMod('stat:S', 'add', 1, 'weapon:self'), mkMod('stat:AP', 'improve', 1, 'weapon:self')]);
  const mStabilizer = mod('Стабилизатор отдачи', 'weaponmod', 'weapon', 5, 'Hit −1 для тяжёлого оружия.', [mkMod('weapon:skill', 'add', -1, 'weapon:self')]);
  const mBayonet = mod('Штык-нож', 'weaponmod', 'weapon', 1, 'Добавляет ближнюю атаку S4 AP0 D1.', []);
  const mSmartLink = mod('Умный линк', 'weaponmod', 'weapon', 7, 'Hit −1 и +1 атака.', [mkMod('weapon:skill', 'add', -1, 'weapon:self'), mkMod('stat:A', 'add', 1, 'weapon:self')]);
  const mServo = mod('Усиленные сервоприводы', 'suitmod', 'suit', 8, '+1 Сила и +1 Движение носителя костюма.', [mkMod('stat:S', 'add', 1), mkMod('stat:M', 'add', 1)]);
  const mTarget = mod('Целевой сопроцессор', 'suitmod', 'suit', 12, 'Hit всего оружия костюма −1.', [mkMod('weapon:skill', 'add', -1, 'zone:suit')]);
  const mReactor = mod('Дополнительный реактор', 'suitmod', 'suit', 6, '+1 Рана костюма.', [mkMod('stat:W', 'add', 1)]);
  const mJumpJets = mod('Прыжковые двигатели', 'suitmod', 'suit', 10, 'Движение 12" и Полёт.', [mkMod('stat:M', 'set', 12)], );
  const mShieldGen = mod('Генератор щита', 'suitmod', 'suit', 12, 'Инвуль 4+ костюма.', [mkMod('stat:INV', 'set', 4)]);
  const mAI = mod('Боевой ИИ', 'suitmod', 'suit', 15, 'BS −1 и +1 к попаданию.', [mkMod('stat:BS', 'improve', 1), mkMod('roll:hit', 'add', 1)]);
  const mRepair = mod('Система авторемонта', 'suitmod', 'suit', 9, 'Feel No Pain 5+ для костюма.', []);
  const mStealth = mod('Стелс-генератор', 'suitmod', 'suit', 11, 'Врагу сложнее попасть: roll:hit −1.', [mkMod('roll:hit', 'add', -1)]);
  const mHardpoint = mod('Дополнительный подвес', 'suitmod', 'suit', 8, 'Порождает слот оружия костюма.', []);
  const mPlateSuit = mod('Усиленная пластина костюма', 'armormod', 'armor', 5, 'Улучшает броню участка костюма на 2.', [mkMod('stat:AR_ZONE', 'improve', 2)]);
  objects.push(mPlate, mSeal, mAdamant, mReactive, mCamoArmor, mScope, mHeavy, mMag, mSuppressor, mCooling, mOvercharge, mStabilizer, mBayonet, mSmartLink, mServo, mTarget, mReactor, mJumpJets, mShieldGen, mAI, mRepair, mStealth, mHardpoint, mPlateSuit);
  mJumpJets.keywords = [{ name: 'Полёт' }];
  mRepair.keywords = [{ name: 'Feel No Pain', param: 5 }];
  mHardpoint.grantsSlots = [grant('weapon', 'Подвес оружия', ['weapon'], 1, '', { tags: ['hand', 'hardpoint'] })];

  /* --- костюмы: полные комплекты брони, отдельные куклы --- */
  const suit = (name, folder, points, fits, armorVals, statMods, kws, slots, forbid, suppress, text) => obj('item', name, { itemKind: 'suit', folder, points, fitsSizes: fits, excludeGroup: 'suit',
    keywords: kws.map(n => ({ name: n })), mods: [...zoneArmor(...armorVals), ...(statMods || [])], grantsSlots: slots, forbidKinds: forbid || [], suppressKinds: suppress || ['armor'], text });
  const suitSlots = (sys, plates, weapons, extra) => [grant('mod', 'Система', ['suitmod'], sys), grant('plate', 'Пластина: голова', ['armormod'], plates[0], 'head'), grant('plate', 'Пластина: торс', ['armormod'], plates[1], 'torso'), grant('plate', 'Пластина: руки', ['armormod'], plates[2], 'arms'), grant('plate', 'Пластина: ноги', ['armormod'], plates[3], 'legs'), grant('weapon', 'Подвес оружия', ['weapon'], weapons, '', { tags: ['hand', 'hardpoint'] }), ...(extra || [])];
  const sPower = suit('Силовая броня Астартес', 'Адептус Астартес', 25, [2], [6, 5, 6, 7], [], ['Громоздкий'], suitSlots(2, [1, 2, 1, 1], 1), [], ['armor'], 'Полный комплект: пороги брони 6/5/6/7. Надетая под низом броня не учитывается. Множество слотов под пластины и системы.');
  const sPowerArtificer = suit('Артифисерская броня', 'Адептус Астартес', 40, [2], [5, 4, 5, 6], [mkMod('stat:W', 'add', 1), mkMod('stat:INV', 'set', 5)], ['Громоздкий'], suitSlots(3, [1, 2, 2, 1], 1), [], ['armor'], 'Реликтовая силовая броня: лучше пороги, +1 рана, инвуль 5+.');
  const sPhobos = suit('Броня Фобос', 'Адептус Астартес', 20, [2], [7, 6, 7, 8], [mkMod('stat:M', 'add', 1)], ['Пехота', 'Инфильтрация'], suitSlots(2, [1, 1, 1, 1], 1), ['Громоздкий'], ['armor'], 'Лёгкая броня скрытого действия: нельзя носить громоздкое снаряжение под ней.');
  const sGravis = suit('Броня Гравис', 'Адептус Астартес', 35, [2], [5, 4, 5, 6], [mkMod('stat:W', 'add', 1), mkMod('stat:M', 'add', -1)], ['Громоздкий'], suitSlots(3, [1, 2, 2, 1], 2), [], ['armor'], 'Тяжёлая штурмовая броня: +1 рана, −1 движение, два подвеса.');
  const sTermi = suit('Терминаторская броня', 'Адептус Астартес', 45, [2], [5, 4, 5, 6], [mkMod('stat:W', 'add', 1), mkMod('stat:M', 'add', -1), mkMod('stat:INV', 'set', 5)], ['Терминатор', 'Громоздкий'], suitSlots(3, [1, 2, 2, 1], 2), ['armor'], ['armor'], 'Тяжёлый экзоскелет: под неё вообще нельзя носить броню — снимите заранее.');
  const sCataphractii = suit('Броня Катафрактий', 'Адептус Астартес', 50, [2], [4, 3, 4, 5], [mkMod('stat:W', 'add', 2), mkMod('stat:M', 'add', -2), mkMod('stat:INV', 'set', 4)], ['Терминатор', 'Громоздкий'], suitSlots(3, [2, 2, 2, 2], 2), ['armor'], ['armor'], 'Архаичный терминаторский комплект: очень тяжёлый, но крайне защищённый.');
  const sTartaros = suit('Броня Тартарос', 'Адептус Астартес', 48, [2], [5, 4, 5, 6], [mkMod('stat:W', 'add', 1), mkMod('stat:INV', 'set', 5)], ['Терминатор', 'Громоздкий'], suitSlots(3, [1, 2, 2, 1], 2), ['armor'], ['armor'], 'Подвижный терминаторский комплект: без штрафа движения.');
  const sCrisis = suit('Кризис-костюм XV8', 'Тау', 60, [3], [6, 5, 6, 6], [mkMod('stat:M', 'set', 10), mkMod('stat:T', 'set', 5), mkMod('stat:W', 'set', 6), mkMod('stat:S', 'set', 5)], ['Прыжковый ранец', 'Полёт', 'Боевой костюм', 'Громоздкий'], suitSlots(3, [0, 2, 0, 1], 3), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Боевой костюм Тау: только для пилота (размер 3). M10 T5 W6 S5, три подвеса оружия.');
  const sCrisisCommander = suit('Кризис-командир XV8-02', 'Тау', 80, [3], [5, 4, 5, 5], [mkMod('stat:M', 'set', 12), mkMod('stat:T', 'set', 5), mkMod('stat:W', 'set', 7), mkMod('stat:S', 'set', 5), mkMod('stat:BS', 'improve', 1)], ['Прыжковый ранец', 'Полёт', 'Боевой костюм', 'Персонаж'], suitSlots(4, [1, 2, 1, 1], 4), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Командирский кризис: четыре подвеса и улучшенные системы.');
  const sStealth = suit('Стелс-костюм XV25', 'Тау', 35, [2], [7, 6, 7, 7], [mkMod('stat:M', 'set', 8), mkMod('stat:T', 'set', 4), mkMod('stat:W', 'set', 3)], ['Боевой костюм', 'Инфильтрация'], suitSlots(2, [0, 1, 0, 1], 2), ['Громоздкий'], ['armor'], 'Лёгкий скрытый костюм: не принимает громоздкое снаряжение.');
  const sBroadside = suit('Броадсайд XV88', 'Тау', 90, [3], [5, 4, 5, 5], [mkMod('stat:M', 'set', 6), mkMod('stat:T', 'set', 6), mkMod('stat:W', 'set', 8), mkMod('stat:S', 'set', 6)], ['Боевой костюм', 'Громоздкий'], suitSlots(3, [1, 2, 1, 2], 3), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Тяжёлый огневой костюм: рельсотроны и ракетные системы.');
  const sRiptide = suit('Риптайда XV104', 'Тау', 140, [3], [4, 3, 4, 4], [mkMod('stat:M', 'set', 12), mkMod('stat:T', 'set', 7), mkMod('stat:W', 'set', 12), mkMod('stat:S', 'set', 7), mkMod('stat:INV', 'set', 5)], ['Боевой костюм', 'Полёт', 'Громоздкий'], suitSlots(4, [1, 3, 2, 2], 4), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Тяжёлый боевой костюм с полётом и щитом.');
  const sGhostkeel = suit('Госткиль XV95', 'Тау', 110, [3], [5, 4, 5, 5], [mkMod('stat:M', 'set', 10), mkMod('stat:T', 'set', 6), mkMod('stat:W', 'set', 9)], ['Боевой костюм', 'Инфильтрация', 'Громоздкий'], suitSlots(3, [1, 2, 1, 1], 3), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Скрытый тяжёлый костюм с дронами и stealth-системами.');
  const sCenturion = suit('Центурион', 'Адептус Астартес', 70, [2], [4, 3, 4, 5], [mkMod('stat:W', 'add', 3), mkMod('stat:M', 'add', -2), mkMod('stat:S', 'add', 2)], ['Громоздкий', 'Техника'], suitSlots(3, [2, 3, 2, 2], 3), ['armor'], ['armor'], 'Штурмовой экзоскелет астартес: почти лёгкая техника.');
  const sDread = suit('Дредноут Кастаферум', 'Адептус Астартес', 120, [3], [4, 3, 4, 4], [mkMod('stat:M', 'set', 6), mkMod('stat:T', 'set', 7), mkMod('stat:W', 'set', 8), mkMod('stat:S', 'set', 7), mkMod('stat:INV', 'set', 5)], ['Дредноут', 'Техника', 'Громоздкий'], suitSlots(3, [2, 3, 2, 2], 2, [grant('gear', 'Саркофаг', ['gear', 'implant'], 1, 'torso')]), ['armor', 'cyberlimb'], ['armor', 'cyberlimb'], 'Боевое шасси дредноута: пилот в саркофаге, броня шасси заменяет личную.');
  const sKastelan = suit('Кастеллан-робот', 'Механикус', 100, [1], [5, 4, 5, 5], [mkMod('stat:M', 'set', 6), mkMod('stat:T', 'set', 6), mkMod('stat:W', 'set', 7), mkMod('stat:S', 'set', 6)], ['Кибернетика', 'Техника', 'Громоздкий'], suitSlots(3, [1, 2, 2, 2], 2), ['armor'], ['armor'], 'Робот Механикус: управляется кибернетическими протоколами.');
  const sServitor = suit('Экзоскелет сервитора', 'Механикус', 20, [1], [8, 7, 8, 8], [mkMod('stat:S', 'add', 2), mkMod('stat:M', 'add', -1)], ['Кибернетика'], suitSlots(1, [0, 1, 1, 0], 1), ['armor'], ['armor'], 'Промышленный экзоскелет для сервитора.');
  objects.push(sPower, sPowerArtificer, sPhobos, sGravis, sTermi, sCataphractii, sTartaros, sCrisis, sCrisisCommander, sStealth, sBroadside, sRiptide, sGhostkeel, sCenturion, sDread, sKastelan, sServitor);

  /* --- куклы: тела, кибернетика, снаряжение, костюмы --- */
  const bodyZones = (extra) => [
    { id: 'head#1', label: 'Голова', accepts: ['armor'], capacity: 1, excludeGroup: 'head', hitZone: 'head' },
    { id: 'torso#1', label: 'Торс', accepts: ['armor'], capacity: 1, hitZone: 'torso' },
    { id: 'arm#1', label: 'Рука 1', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
    { id: 'arm#2', label: 'Рука 2', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
    { id: 'armplate#1', label: 'Наручи / наплечники', accepts: ['armor'], capacity: 1, hitZone: 'arms' },
    { id: 'leg#1', label: 'Нога 1', accepts: ['armor', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'legs' },
    { id: 'leg#2', label: 'Нога 2', accepts: ['armor', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'legs' },
    { id: 'pouch#1', label: 'Подсумки', accepts: ['gear'], capacity: 2, hitZone: '' }, ...(extra || []) ];
  const dolls = [
    { id: 'doll-humanoid', name: 'Гуманоид', kind: 'body', zones: bodyZones() },
    { id: 'doll-cyber', name: 'Кибернетика', kind: 'cyber', zones: [
      { id: 'arm#3', label: 'Рука 3 (доп.)', accepts: ['implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'implant#1', label: 'Корпусный имплант', accepts: ['implant'], capacity: 1, hitZone: 'torso' },
      { id: 'implant#2', label: 'Нейроимплант', accepts: ['implant'], capacity: 1, hitZone: 'head' } ] },
    { id: 'doll-gear', name: 'Снаряжение', kind: 'gear', zones: [
      { id: 'gear#1', label: 'Подвес', accepts: ['gear'], capacity: 2, hitZone: '' },
      { id: 'gear#2', label: 'Рюкзак', accepts: ['gear', 'weapon'], capacity: 1, hitZone: 'torso' } ] },
    { id: 'doll-suit', name: 'Костюм', kind: 'suit', zones: [
      { id: 'suit#1', label: 'Костюм / экзоскелет', accepts: ['suit'], capacity: 1, excludeGroup: 'suit', hitZone: '' },
      { id: 'power#1', label: 'Ранец / питание', accepts: ['gear'], capacity: 1, hitZone: 'torso' } ] },
    { id: 'doll-astartes', name: 'Тело астартес', kind: 'body', zones: bodyZones([{ id: 'implant#1', label: 'Интерфейс брони', accepts: ['implant'], capacity: 1, hitZone: 'torso' }]) },
    { id: 'doll-pilot', name: 'Интерфейс пилота', kind: 'body', zones: [
      { id: 'head#1', label: 'Шлем / нейрошлем', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'head' },
      { id: 'torso#1', label: 'Пилотский комбинезон', accepts: ['armor', 'gear'], capacity: 1, hitZone: 'torso' },
      { id: 'arm#1', label: 'Рука 1', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#2', label: 'Рука 2', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'leg#1', label: 'Нога 1', accepts: ['armor', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'legs' },
      { id: 'leg#2', label: 'Нога 2', accepts: ['armor', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'legs' },
      { id: 'implant#1', label: 'Пилотский интерфейс', accepts: ['implant'], capacity: 1, hitZone: 'torso' } ] },
    { id: 'doll-cyber-heavy', name: 'Тяжёлая кибернетика', kind: 'cyber', zones: [
      { id: 'arm#3', label: 'Серво-рука 1', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#4', label: 'Серво-рука 2', accepts: ['weapon', 'implant', 'cyberlimb'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'implant#1', label: 'Реактор / питание', accepts: ['implant', 'gear'], capacity: 1, hitZone: 'torso' },
      { id: 'implant#2', label: 'Когитатор', accepts: ['implant'], capacity: 1, hitZone: 'head' } ] },
    { id: 'doll-belt', name: 'Пояс и подсумки', kind: 'gear', zones: [
      { id: 'pouch#1', label: 'Подсумок', accepts: ['gear'], capacity: 3, hitZone: '' },
      { id: 'gear#1', label: 'Набедренный подвес', accepts: ['gear', 'weapon'], capacity: 1, hitZone: 'legs' } ] },
    { id: 'doll-backpack', name: 'Ранец и питание', kind: 'gear', zones: [
      { id: 'gear#1', label: 'Ранец', accepts: ['gear'], capacity: 1, hitZone: 'torso' },
      { id: 'gear#2', label: 'Боекомплект', accepts: ['gear'], capacity: 2, hitZone: '' },
      { id: 'power#1', label: 'Энергокабель', accepts: ['gear', 'implant'], capacity: 1, hitZone: 'torso' } ] },
    { id: 'doll-hardpoints', name: 'Оружейные подвесы', kind: 'gear', zones: [
      { id: 'weapon#1', label: 'Подвес 1', accepts: ['weapon'], capacity: 1, hitZone: '', tags: ['hardpoint'] },
      { id: 'weapon#2', label: 'Подвес 2', accepts: ['weapon'], capacity: 1, hitZone: '', tags: ['hardpoint'] },
      { id: 'mod#1', label: 'Модификации подвесов', accepts: ['weaponmod', 'suitmod'], capacity: 2, hitZone: '' } ] },
    { id: 'doll-orK', name: 'Тело орка', kind: 'body', zones: bodyZones([{ id: 'pouch#2', label: 'Трофеи', accepts: ['gear'], capacity: 2, hitZone: '' }]) },
    { id: 'doll-eldar', name: 'Тело эльдара', kind: 'body', zones: bodyZones([{ id: 'implant#1', label: 'Психоконденсатор', accepts: ['implant'], capacity: 1, hitZone: 'head' }]) },
    { id: 'doll-necron', name: 'Некрон-шасси', kind: 'body', zones: bodyZones([{ id: 'implant#1', label: 'Протокол реанимации', accepts: ['implant'], capacity: 1, hitZone: 'torso' }]) },
    { id: 'doll-tyranid', name: 'Тиранид-биоформа', kind: 'body', zones: [
      { id: 'head#1', label: 'Голова / сенсоры', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'head' },
      { id: 'torso#1', label: 'Биоторс', accepts: ['armor'], capacity: 1, hitZone: 'torso' },
      { id: 'arm#1', label: 'Когти 1', accepts: ['weapon', 'implant'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#2', label: 'Когти 2', accepts: ['weapon', 'implant'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#3', label: 'Био-оружие', accepts: ['weapon'], capacity: 1, hitZone: 'arms', tags: ['hardpoint'] },
      { id: 'leg#1', label: 'Нога 1', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'legs' },
      { id: 'leg#2', label: 'Нога 2', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'legs' } ] },
    { id: 'doll-servitor', name: 'Сервитор-шасси', kind: 'body', zones: [
      { id: 'torso#1', label: 'Корпус', accepts: ['armor', 'implant'], capacity: 1, hitZone: 'torso' },
      { id: 'arm#1', label: 'Инструмент 1', accepts: ['weapon', 'implant'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'arm#2', label: 'Инструмент 2', accepts: ['weapon', 'implant'], capacity: 1, hitZone: 'arms', tags: ['hand'] },
      { id: 'gear#1', label: 'Грузовой подвес', accepts: ['gear'], capacity: 2, hitZone: '' } ] },
  ];
  const suits = [sPower, sPowerArtificer, sPhobos, sGravis, sTermi, sCataphractii, sTartaros, sCrisis, sCrisisCommander, sStealth, sBroadside, sRiptide, sGhostkeel, sCenturion, sDread, sKastelan, sServitor];
  for (const s of suits) dolls.push({ id: 'doll-suit-' + s.id, name: 'Костюм: ' + s.name, kind: 'suit', suitId: s.id, zones: [{ id: 'suit#1', label: 'Костюм / экзоскелет', accepts: ['suit'], capacity: 1, excludeGroup: 'suit', hitZone: '', tags: [] }] });

  const P = { schemaVersion: 5, name: '40k-mod', statDefs, sheetLayout: { ...Core.defaultSheetLayout(), statOrder },
    rules: { rollCaps: { hit: 1, wound: 1, save: 1 }, maxDepth: 4, hitLoc: Core.defaultHitRules() },
    keywords, objects, dolls, characters: [], roster: { charIds: [], limits: { points: 1500, maxChars: 10, maxDup: 4 } }, savedViews: [] };

  /* --- демо: техножрец с кибер-рукой, капитан в силовой броне, терминатор, кризис --- */
  const mkDolls = ids => ids.map(id => Core.instDoll(id, dolls.find(d => d.id === id)));
  const ch = { id: Core.uid(), name: 'Магос Каль-7', profileId: pTech.id, dolls: mkDolls(['doll-humanoid', 'doll-cyber', 'doll-gear', 'doll-suit']) };
  Core.equip(P, ch, 0, 'head#1', iHelmet);
  Core.equip(P, ch, 0, 'head#1.mod#1', mPlate);
  Core.equip(P, ch, 0, 'arm#1', wBolt);
  Core.equip(P, ch, 0, 'arm#1.mod#1', mScope);
  Core.equip(P, ch, 0, 'torso#1', iCarapace);
  Core.equip(P, ch, 0, 'leg#1', iGreaves);
  Core.equip(P, ch, 0, 'armplate#1', iBracers);
  Core.equip(P, ch, 0, 'armplate#1.mod#1', mSeal);
  Core.equip(P, ch, 1, 'arm#3', iArm);
  Core.equip(P, ch, 1, 'arm#3.weapon#1', wSword);
  Core.equip(P, ch, 1, 'arm#3.implant#1', iImplant);
  ch.dolls[0].traits = [{ kind: 'kw', name: 'Feel No Pain', param: 5 }];
  const ch2 = { id: Core.uid(), name: 'Капитан Хьялмар', profileId: pCapt.id, dolls: mkDolls(['doll-astartes', 'doll-gear', 'doll-suit-' + sPower.id]) };
  Core.enterSuit(P, ch2, sPower);
  Core.equip(P, ch2, 2, 'suit#1.mod#1', mTarget);
  Core.equip(P, ch2, 2, 'suit#1.plate#2', mPlate);
  Core.equip(P, ch2, 0, 'arm#1', wMCBolt);
  Core.equip(P, ch2, 0, 'arm#2', wRelic);
  Core.equip(P, ch2, 0, 'torso#1', iMarinePlate);
  ch2.dolls[0].traits = [{ kind: 'ability', id: aRites.id }];
  const ch3 = { id: Core.uid(), name: 'Терминатор Бьорн', profileId: pTermi.id, dolls: mkDolls(['doll-astartes', 'doll-suit-' + sTermi.id]) };
  Core.enterSuit(P, ch3, sTermi);
  Core.equip(P, ch3, 1, 'suit#1.weapon#1', wHeavyBolter);
  Core.equip(P, ch3, 1, 'suit#1.weapon#2', wPowerFist);
  Core.equip(P, ch3, 1, 'suit#1.mod#1', mReactor);
  const ch4 = { id: Core.uid(), name: 'Шас'о Кай'с', profileId: pPilot.id, dolls: mkDolls(['doll-pilot', 'doll-suit-' + sCrisis.id]) };
  Core.enterSuit(P, ch4, sCrisis);
  Core.equip(P, ch4, 1, 'suit#1.weapon#1', wCrisisBlaster);
  Core.equip(P, ch4, 1, 'suit#1.weapon#2', wPlasma);
  Core.equip(P, ch4, 1, 'suit#1.weapon#3', wFlamer);
  Core.equip(P, ch4, 1, 'suit#1.mod#1', mTarget);
  P.characters = [ch, ch2, ch3, ch4];
  P.roster.charIds = [ch.id, ch2.id, ch3.id, ch4.id];
  return Core.migrate(P);
}
