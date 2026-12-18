// cards.js — the Tideledger card pool: four families, costs in shells,
// attack/health, one readable ability each, and a bold SVG silhouette.
export const FAMILIES = {
  tide:    { name: 'Tide',    icon: '≈', color: '#2ec4e6', deep: '#0b5e7a', synergy: 'Tide kin: +1 attack' },
  reef:    { name: 'Reef',    icon: '✿', color: '#ff7a9e', deep: '#8a2a4a', synergy: 'Reef kin: +2 health' },
  abyss:   { name: 'Abyss',   icon: '◆', color: '#9b7bff', deep: '#3c2470', synergy: 'Abyss kin: bites for 1' },
  lantern: { name: 'Lantern', icon: '✦', color: '#ffc94d', deep: '#8a5a08', synergy: 'Lantern kin: +1 shell' },
};

// art: a simple creature silhouette path drawn inside a 100x80 viewBox.
export const CARDS = [
  { id:'minnow',   name:'Ledger Minnow',   family:'tide',    cost:1, atk:2, hp:1, text:'Swift — strikes at once.', swift:true,
    art:'M8 44 Q34 18 62 30 L92 14 L84 42 L92 68 L62 52 Q34 64 8 44Z M30 40 a4 4 0 1 0 .1 0Z' },
  { id:'jelly',    name:'Inkcap Jelly',    family:'tide',    cost:2, atk:1, hp:4, text:'On play: draw a card.', draw:1,
    art:'M18 38 Q20 10 50 10 Q80 10 82 38 Q66 46 50 38 Q34 46 18 38Z M28 44 q-4 16 2 26 M44 46 q-2 16 2 26 M60 46 q2 16-2 26 M74 44 q4 14-2 24' },
  { id:'seahorse', name:'Vault Seahorse',  family:'tide',    cost:3, atk:3, hp:3, text:'On play: heal your keeper 2.', heal:2,
    art:'M58 8 Q78 12 76 30 L92 38 L74 44 Q80 62 62 72 Q44 80 38 64 Q56 66 56 52 Q56 40 44 36 Q30 30 36 16 Q42 6 58 8Z' },
  { id:'eel',      name:'Current Eel',     family:'tide',    cost:4, atk:5, hp:3, text:'Swift — strikes at once.', swift:true,
    art:'M6 58 Q30 20 52 44 Q72 66 94 30 L88 58 Q64 84 44 60 Q26 40 6 72Z' },
  { id:'crab',     name:'Coinclaw Crab',   family:'reef',    cost:2, atk:2, hp:4, text:'Guard — foes must strike it first.', guard:true,
    art:'M26 52 Q26 30 50 30 Q74 30 74 52 Q74 66 50 66 Q26 66 26 52Z M14 26 a12 12 0 1 0 .1 0 M86 26 a12 12 0 1 0 .1 0 M20 64 l-12 8 M34 68 l-6 10 M80 64 l12 8 M66 68 l6 10' },
  { id:'turtle',   name:'Abacus Turtle',   family:'reef',    cost:3, atk:1, hp:7, text:'Guard — foes must strike it first.', guard:true,
    art:'M14 56 Q18 26 50 24 Q82 26 86 56 Q50 68 14 56Z M86 48 a9 9 0 1 0 .1 0 M26 66 l-4 8 M72 66 l4 8 M34 38 h32 M50 28 v26' },
  { id:'coral',    name:'Coral Auditor',   family:'reef',    cost:4, atk:3, hp:6, text:'On play: +2 health to a lane ally.', buffHp:2,
    art:'M50 74 V44 M50 52 Q34 48 30 30 M50 46 Q66 42 70 24 M30 30 q-10-2-12-14 M30 30 q2-12-4-20 M70 24 q10-4 10-16 M70 24 q0-12 8-18 M38 74 h24' },
  { id:'manta',    name:'Receipt Manta',   family:'reef',    cost:5, atk:5, hp:6, text:'Guard — foes must strike it first.', guard:true,
    art:'M50 18 Q66 34 96 30 Q82 54 58 58 L54 76 L46 76 L42 58 Q18 54 4 30 Q34 34 50 18Z' },
  { id:'angler',   name:'Debt Angler',     family:'abyss',   cost:2, atk:3, hp:2, text:'On play: bite the foe for 1.', bite:1,
    art:'M14 50 Q22 26 52 28 Q84 30 88 48 Q84 66 50 68 Q20 66 14 50Z M40 28 Q44 10 62 8 M62 8 a6 6 0 1 0 .1 0 M78 44 l6 6 l-8 2 M66 56 l4 6 l-8-1' },
  { id:'squid',    name:'Forfeit Squid',   family:'abyss',   cost:3, atk:4, hp:3, text:'On play: bite the foe for 2.', bite:2,
    art:'M50 6 Q72 18 68 44 L60 40 L56 66 L48 44 L42 68 L36 42 L30 62 L32 40 Q28 16 50 6Z' },
  { id:'shark',    name:'Interest Shark',  family:'abyss',   cost:5, atk:7, hp:4, text:'Swift — strikes at once.', swift:true,
    art:'M4 48 Q30 24 58 30 L66 12 L74 32 L96 20 L88 44 L96 66 L70 54 Q34 68 4 48Z M70 42 a3.5 3.5 0 1 0 .1 0' },
  { id:'leviathan',name:'The Final Balance',family:'abyss',  cost:7, atk:8, hp:8, text:'On play: bite the foe for 3.', bite:3,
    art:'M6 54 Q14 22 48 18 Q70 8 84 22 L96 12 L92 38 Q98 58 78 66 Q40 78 6 54Z M76 36 a4 4 0 1 0 .1 0 M20 60 q30 10 58 0' },
  { id:'lanternfish',name:'Tally Lanternfish',family:'lantern',cost:1, atk:1, hp:2, text:'On play: gain 1 shell.', shell:1,
    art:'M16 48 Q28 28 56 30 Q82 32 86 46 Q80 62 52 64 Q24 62 16 48Z M34 30 Q36 14 52 12 M52 12 a7 7 0 1 0 .1 0 M84 46 l12-8 v18Z' },
  { id:'firefly',  name:'Harbour Firefly', family:'lantern', cost:2, atk:2, hp:3, text:'On play: gain 1 shell.', shell:1,
    art:'M50 22 a14 16 0 1 0 .1 0 M36 34 Q14 22 8 40 Q24 52 38 46 M64 34 Q86 22 92 40 Q76 52 62 46 M44 62 l-6 12 M56 62 l6 12' },
  { id:'keeper',   name:'Beacon Keeper',   family:'lantern', cost:4, atk:4, hp:5, text:'On play: heal your keeper 3.', heal:3,
    art:'M38 74 L44 34 h12 L62 74Z M36 34 h28 M42 20 h16 v14 h-16Z M50 8 v8 M28 24 l-10-6 M72 24 l10-6 M46 52 h8 v10 h-8Z' },
  { id:'sunfish',  name:'Gilded Sunfish',  family:'lantern', cost:6, atk:6, hp:7, text:'On play: draw a card, gain 1 shell.', draw:1, shell:1,
    art:'M50 8 Q84 14 86 42 Q84 70 50 74 Q16 70 14 42 Q16 14 50 8Z M50 26 a7 7 0 1 0 .1 0 M30 56 q20 10 40 0 M86 42 l12-6 v14Z' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// An 18-card deck: cheap openers, family pairs for synergy, two finishers.
export const DECK_RECIPE = [
  'minnow','lanternfish','jelly','crab','angler','firefly',
  'seahorse','turtle','squid','eel','coral','keeper',
  'manta','shark','jelly','crab','sunfish','leviathan',
];
