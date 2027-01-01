import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['ijsvlakte', 'duinen', 'bos', 'bergen', 'kloof', 'akkers', 'moeras', 'heide', 'gras', 'rotsen'];
const the = ({ kind, index }: Unit) => (kind === 'region' ? `${[2, 6, 8].includes(index) ? 'het' : 'de'} ${lands[index]}` : `${kind === 'row' ? 'rij' : 'kolom'} ${index + 1}`);
const inThe = (u: Unit) => `${u.kind === 'region' && [0, 5, 7].includes(u.index) ? 'op' : 'in'} ${the(u)}`;
const all = (units: readonly Unit[]) => units.map(the).join(', ').replace(/, (?=[^,]*$)/, ' en ');
const points = (n: number) => `${n} ${n === 1 ? 'punt' : 'punten'}`;

/** Not yet checked by a native speaker. */
export const nl: Words = {
  ...name,
  credits: ['De tekeningen zijn gemaakt met een AI-tekenprogramma. De muziek en geluidjes zijn voor dit spel gemaakt.', 'Letters: Londrina Solid en Atkinson Hyperlegible Next, onder de SIL Open Font License.'],
  needs: { title: 'Een draak wil', rules: ['een eigen rij en kolom', 'een eigen land', 'geen buren, ook schuin'] },
  regions: lands,
  regionsDone: (n, of) => `${n} van ${of} landen`,
  piece: 'draak', noPiece: 'weggestreept, hier is geen draak', goesHere: 'hier komt de draak', place: 'Zet een draak neer', placeIt: 'Zet de draak neer', placed: 'Draak neergezet', placedAt: (where) => `Draak op ${where}`,
  regionTaken: 'Land is bezet!',
  broken: { row: 'In deze rij zit al een draak.', column: 'In deze kolom zit al een draak.', region: 'In dit land zit al een draak.', touch: 'Ook hoeken mogen elkaar niet raken.' },
  wrong: 'Daar zit geen draak.',
  undoIt: 'Tik op Herstel om je vlam terug te krijgen.', undoNew: 'Nieuw! Tik op Herstel, dan is de fout weg en krijg je je vlam terug. Dat kan twee keer per bord.', how: 'Tik om weg te strepen. Tik dubbel voor een draak.', howSpoken: 'Dubbeltikken streept weg. De actie ‘Zet een draak neer’ plaatst er een.',
  outOfLives: { title: 'Geen vlammen meer', body: 'Drie nieuwe zijn gratis, wat je ook kiest.', contest: 'Drie nieuwe zijn gratis. Hoe dan ook verbrandt er een blok van je wedstrijdvuur.' },
  lastLife: { title: 'Laatste vlam!', body: 'Neem de tijd.' },
  tidy: { one: 'Netjes gedaan!', all: 'Alles duidelijk!' }, party: 'Vlammend!', hard: { title: 'Moeilijke kaart!', body: 'Neem de tijd' }, praise: ['Lekker warm!', 'Het knettert!', 'Gloeiend!', 'Brulgoed!', 'Vurig!', 'Vulkanisch!'], snug: 'Knus!',
  won: { again: ['Nooit opgegeven', 'Terug, en beter'], hard: ['Zelfs de moeilijke', 'Dat was een pittige'], alone: ['Geen enkele ruzie', 'Plek voor iedereen'], clean: ['Ieder zijn plek', 'Allemaal op hun plek'], slipped: ['Eindelijk rust', 'Eindelijk thuis'] },
  truths: { again: 'Je probeerde het nog eens, en het lukte.', hard: 'Een moeilijke, en het is je gelukt.', hardClean: 'Een moeilijke, en elke draak in één keer goed.', hardAlone: 'Een moeilijke, zonder hulp en zonder fouten.', alone: 'Zonder hulp en zonder fouten.', clean: 'Elke draak in één keer goed.', slippedAlone: 'Je deed het helemaal zonder hulp.', slipped: (n) => `Alle ${n} draken hebben hun eigen plek.` },
  hints: {
    unit: the,
    blocks: 'Deze draak blokkeert zijn rij, zijn kolom, zijn land en elk vakje dat hij raakt.',
    only: (u) => `Er is maar één vakje ${inThe(u)}, dus de draak komt daar.`,
    last: (u) => `Er is nog maar één vakje vrij ${inThe(u)}, dus de draak komt daar.`,
    inside: (a, b) => `De draak van ${the(a)} moet ${inThe(b)} zitten, dus de rest van ${the(b)} valt af.`,
    either: (u, n) => `Welk vakje het ook wordt, de draak van ${the(u)} blokkeert ${n === 1 ? 'dit vakje' : 'deze vakjes'}.`,
    fill: (these, those) => `De draken van ${all(these)} vullen ${all(those)}, dus daar past niets anders.`,
    empties: (u) => `Dan is er geen enkel vakje meer over ${inThe(u)}, dus dat kan niet.`,
  },
  lesson: {
    steps: {
      land: 'Elk gekleurd land krijgt één draak. Tik snel twee keer op het vakje met streepjes om hem neer te zetten.', region: 'Dit land heeft zijn draak en wil geen andere. Tik op het andere vakje om het weg te strepen.', row: 'Elke rij krijgt maar één draak. Streep de rest van deze rij weg.', column: 'Elke kolom krijgt er ook maar één. Streep de rest weg, helemaal naar beneden.',
      touch: 'Twee draken raken elkaar nooit, ook niet bij een hoek. Streep deze ook weg.', left: 'Kijk, in dit land is nog maar één vakje over! Tik er twee keer op.', drag: 'De nieuwe draak blokkeert er nog drie: twee eronder en één bij zijn hoek. Veeg er met je vinger overheen.', rest: 'Jouw beurt! Nog twee draken zoeken een plek. Tik twee keer op een vakje om er een neer te zetten.', fresh: 'Een nieuwe kaart, helemaal voor jou. Zoek voor elke draak een plek. Kom je er niet uit, tik dan op Tip.',
    },
    spoken: { drag: 'De nieuwe draak blokkeert er nog drie: twee eronder en één bij zijn hoek. Streep ze alle drie weg.', rest: 'Jouw beurt! Nog twee draken zoeken een plek. Dubbeltikken streept een vakje weg. Gebruik de actie ‘Zet een draak neer’ om er een te plaatsen.' },
    done: { land: 'Ja! Daar hoort hij.', left: 'Ja! Daar hoort hij.', region: 'Ja! Eén draak in elk land.', row: 'Ja! Eén in elke rij.', column: 'Ja! Eén in elke kolom.', touch: 'Ja! Geen buren.', drag: 'Ja! Dat gaat sneller.', rest: 'Elke draak heeft zijn plek!', fresh: 'Elke draak heeft zijn plek!' },
    over: 'Je weet alles! Vanaf nu kost een draak op de verkeerde plek een vlam. Je hebt er drie:',
    cramped: { row: 'Met een draak hier heeft de lichte rij geen plek meer voor een eigen draak.', column: 'Met een draak hier heeft de lichte kolom geen plek meer voor een eigen draak.', region: 'Met een draak hier heeft het lichte land geen plek meer voor een eigen draak.' },
  },
  contest: {
    win: (n) => `Win levels. Elke vlam die je niet kwijtraakt is ${points(n)} waard.`, sum: (left, n) => `${left} vlammen is ${points(n)}`,
    grows: (n, most) => `Elke winst legt een houtblok op je kampvuur, tot ${most}, en elk blok geeft ${points(n)} extra bij een winst.`, shrinks: 'Zijn je vlammen op of begin je opnieuw, dan verbrandt er een blok.', growsSpoken: (most) => `Een kampvuur dat groeit bij elke winst, tot ${most} blokken`,
    next: (n) => (n ? `Volgende winst: je kampvuur geeft ${points(n)} extra.` : 'Win een level en leg het eerste blok op het vuur.'), nextSpoken: (n, most) => `${n} van ${most} blokken op je kampvuur.`,
    price: 'En er verbrandt een blok van je wedstrijdvuur.', earned: (left, grown, n) => `${left} ${left === 1 ? 'vlam' : 'vlammen'} over en ${grown} ${grown === 1 ? 'blok' : 'blokken'} op het vuur: ${points(n)} in de wedstrijd.`,
  },
  week: { to: (n) => `Nog ${n} ${n === 1 ? 'dag' : 'dagen'} tot de schat`, got: 'Schat gevonden!', more: (n) => (n === 1 ? 'Nog één dag en je vindt dit in de grot.' : `Nog ${n} dagen en je vindt dit in de grot.`), found: 'Gevonden in de grot!' },
  noises: 'Drakengeluiden', run: (n) => `Zet ${n} draken na elkaar goed`,
  prizes: { faces: ['klaar', 'vrolijk', 'verrast', 'nieuwsgierig', 'slaperig', 'dromerig', 'sip', 'trots', 'brullend', 'verlegen'], frames: ['gewone ring', 'golven', 'touw', 'bladeren', 'stenen', 'nachthemel', 'vlammen', 'zon'], things: ['tent', 'schatkist', 'vuurtoren', 'kampvuur', 'walvis', 'stenen toren', 'luchtballon', 'vriend'] },
  share: { daily: (date, time, flawless) => `Ik vond een plek voor elke draak op de kaart van ${date} in ${time}${flawless ? ', zonder hulp en zonder fouten' : ''}.`, friend: 'Dragons Need Room is een puzzelspel zonder reclame en zonder iets te kopen. Elke draak wil een eigen rij, kolom en land.' },
};
