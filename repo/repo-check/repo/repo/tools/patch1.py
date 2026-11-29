import io, sys, re
path = 'recruit-forge.html'
s = io.open(path, encoding='utf-8').read()

def splice(start_marker, end_marker, newfile, keep_end=True):
    global s
    i = s.index(start_marker)
    j = s.index(end_marker, i)
    new = io.open('tools/new/' + newfile, encoding='utf-8').read()
    s = s[:i] + new + s[j:]
    print('spliced', newfile, '->', j - i, 'chars replaced by', len(new))

splice('const SHEET_SECTIONS =', '/* ---------- VALUES:', 'core-head.js')
splice('/* сбор контекста и модов персонажа, полный пересчёт */', 'function subX(text, p)', 'core-compute.js')
splice('/* ---------- DOLL: инвентари ---------- */', '/* ---------- ROST ---------- */', 'core-dolls.js')

old_ret = "return { uid, clone, migrate, normalizeChar, evalExpr, SHEET_SECTIONS, WEAPON_COLUMNS, orderKeys, defaultSheetLayout, normalizeSheetLayout, effectiveSheetLayout, applyMods, computeCharacter, instDoll, canEquip, equip, unequip, findSlot, countItems, rosterInfo, itemKind, pathLabel, subX, isDice, parseDice, parseValue, valueInfo, valueText, validateValueInput, looksLikeDiceInput, rollDice };"
new_ret = "return { uid, clone, migrate, normalizeChar, evalExpr, SHEET_SECTIONS, WEAPON_COLUMNS, DEFAULT_WCOLS, HIT_ZONES, ARMOR_STATS, MOD_KINDS, ITEM_KINDS, KIND_RU, itemKindLabel, defaultHitRules, normalizeHitRules, parseFaces, armorStatDefs, guessZone, normalizeZone, normalizeGrant, normalizeMode, orderKeys, defaultSheetLayout, normalizeSheetLayout, effectiveSheetLayout, applyMods, computeCharacter, instDoll, instSlot, canEquip, equip, unequip, findSlot, iterSlots, iterItems, countItems, rosterInfo, itemKind, kindAccepted, isCyberLimb, cyberArms, twoHandedIn, findSuit, isArmSlot, isMeleeMode, diceDist, armorChance, zoneOfFace, rollHit, pathLabel, subX, isDice, parseDice, parseValue, valueInfo, valueText, validateValueInput, looksLikeDiceInput, rollDice };"
assert old_ret in s
s = s.replace(old_ret, new_ret)

io.open(path, 'w', encoding='utf-8').write(s)
print('written', len(s))
