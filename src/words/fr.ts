import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const fr: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'Ça n’a pas marché. Rien n’a changé.',
  back: 'Retour', home: 'Accueil', close: 'Fermer', cancel: 'Annuler', done: 'Terminé', settings: 'Réglages', play: 'Jouer', hint: 'Indice', skip: 'Passer', now: 'maintenant', today: 'Aujourd’hui', fresh: 'Nouveau', hard: 'Difficile',
  level: (n) => `Niveau ${n}`,
  of: (n, all) => `${n} sur ${all}`,
  points: (n) => `${n} ${n < 2 ? 'point' : 'points'}`,
  pointsUnder: (n) => (n < 2 ? 'point' : 'points'),
  hours: (h, min) => (h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time) => `Encore ${time}`,

  main: {
    you: 'Toi', somethingNew: 'du nouveau',
    weekDone: (n, all) => `${n} jours sur ${all}.`,
    toWeek: (days) => `Semaine complète dans ${days} ${days === 1 ? 'jour' : 'jours'}`,
    weekFull: 'Ta semaine est complète !',
    forContest: (n) => `Niveau ${n}, pour ton défi`,
    daily: 'Du jour', dailyFrom: (n) => `S’ouvre après le niveau ${n}`, dailyDone: (time) => `Fini en ${time}`, dailyNew: 'Encore à faire',
    contest: 'Défi', contestIdle: '24 heures', timeUp: 'C’est fini !',
  },

  learn: {
    title: 'Comment jouer', step: (n, all) => `Étape ${n} sur ${all}`,
    marked: (where) => `Marqué : ${where}`,
    allThere: 'C’est tout ce qu’il faut savoir.', onceMore: 'Touche encore une fois, vite !',
    astray: (many) => (many ? 'Pas encore. Prends les cases en pointillés.' : 'Pas encore. Prends la case en pointillés.'),
    another: 'Essaie une autre case.',
    toGame: 'Retour au jeu', toFirst: 'Jouer le niveau 1', next: 'Étape suivante',
    now: 'en cours', later: 'Une règle à apprendre',
  },

  board: {
    square: (row, column, land, state) => `Ligne ${row}, colonne ${column}, ${land}, ${state}`,
    at: (row, column) => `ligne ${row}, colonne ${column}`,
    empty: 'vide', crossed: 'barrée', markedOut: 'à barrer', wrongPlace: 'au mauvais endroit',
    cross: 'Barrer', clear: 'Effacer',
    back: 'Annulé', cleared: (where) => `Effacé : ${where}`, crossedAt: (where) => `Barré : ${where}`,
  },

  playing: {
    score: 'Score', daily: 'Du jour', level: 'Niveau', aHardOne: 'difficile', hardLevel: 'Niveau difficile',
    livesLeft: (n) => `Vies : ${n}.`, livesOf: (n, all) => `Vies : ${n} sur ${all}`,
    rules: 'Les règles.', broken: (rules) => `Pas respecté : ${rules}.`, toDo: (lands) => `Il reste : ${lands}`, nothing: 'rien',
    notHere: 'Pas ici', tooClose: 'Trop près !', rowTaken: 'Ligne prise !', columnTaken: 'Colonne prise !', tapUndo: 'Touche Annuler', halfway: 'À mi-chemin !', nothingToUndo: 'Rien à annuler', undosUsed: 'Déjà utilisé deux fois ici',
    runOf: (n) => `${n} bons d’affilée`, runOver: 'Ta série repart de zéro.', noRule: 'Aucune règle n’est brisée, mais les autres n’auront plus de place.', larger: 'Règles en plus grand', noMistakes: 'sans erreur', allCrossed: 'Tout est barré', oneCrossed: 'Celui-ci est fini',
    goOn: 'Continuer', keepGoing: 'Continuer', sameBoard: 'Même grille', startAgain: 'Recommencer', emptyBoard: 'Grille vide',
    clears: 'Toute la grille sera effacée.', clearIt: 'Oui, effacer', keepPlaying: 'Continuer',
  },

  helpers: {
    undo: 'Annuler', undosLeft: (n) => `Erreurs que tu peux encore annuler : ${n}.`, ruleOut: 'Barrer 3', placeOne: 'Voir 1', from: (name, n) => `${name}, à partir du niveau ${n}`,
    lessons: { ruleOut: 'Nouveau ! « Barrer 3 » barre pour toi trois mauvaises cases. Essaie.', placeOne: 'Nouveau ! « Voir 1 » te montre une bonne case. Essaie.', hint: 'Nouveau ! « Indice » montre l’étape suivante et dit pourquoi. Essaie.' },
    clear: (n) => (n === 1 ? 'L’effacer' : 'Les effacer'), cross: (n) => (n === 1 ? 'La barrer' : 'Les barrer'),
    wrongCrosses: (n) => (n === 1 ? 'Cette croix est au mauvais endroit.' : `Ces ${n} croix sont au mauvais endroit.`),
  },

  finish: {
    dailyDone: 'Grille du jour finie !', levelDone: (n) => `Niveau ${n} fini !`, next: 'Niveau suivant',
    time: 'ton temps', best: 'ton record', daysIn: (month) => `jours en ${month}`, score: 'score', inARow: 'bons d’affilée', levels: 'niveaux d’affilée',
    contestPoints: (n) => (n < 2 ? 'point de défi' : 'points de défi'),
    soFar: (n) => `Défi pour l’instant : ${n} ${n < 2 ? 'point' : 'points'}`, bestYet: 'Ton meilleur défi !',
    timeUp: (n) => `C’est fini ! Ton défi se termine avec ${n} ${n < 2 ? 'point' : 'points'}.`,
    newOne: { face: 'Une nouvelle tête !', frame: 'Un nouveau cadre !', thing: 'Du nouveau sur ta carte !' }, newOnes: 'Des nouveautés !',
    bigger: { why: (n) => `${n} niveaux sans aide et sans erreur !`, ask: 'Tu veux des grilles plus grandes et plus corsées à partir de maintenant ? Tu peux revenir en arrière dans les réglages.', yes: 'Oui, plus grandes', no: 'Continuer comme avant' },
    todayShort: 'Auj.', yourDays: 'Tes jours. Plus c’est court, plus c’est rapide.', times: (all) => `Tes temps. ${all}`, first: 'C’est ta première. La prochaine aura un temps à battre.',
  },

  days: {
    title: 'Grilles du jour', sizes: (n) => `${n} × ${n}`, levels: ['pour débuter', 'facile', 'moyenne', 'corsée', 'féroce'], same: 'Tout le monde a la même.', none: 'Une mise à jour apporte d’autres grilles du jour. Les niveaux ne s’arrêtent jamais.',
    todayAnd: (today, best) => `Aujourd’hui : ${today}. Ton record : ${best}`, fastest: (time) => `Ton record : ${time}`, again: 'Rejouer',
    earlier: 'Mois précédent', later: 'Mois suivant', doneOf: (n, all) => `${n} jours finis sur ${all}`, open: 'Les jours passés restent ouverts.',
    today: 'aujourd’hui', doneIn: (time) => `fini en ${time}`, notPlayed: 'pas joué',
  },

  contest: {
    title: 'Défi de 24 heures', play: (n) => `Jouer le niveau ${n}`, how: 'Combien de points en 24 heures ?', again: 'On recommence ?', start: 'Lancer mes 24 heures',
    asleep: 'Le temps passe aussi quand tu dors. Tu peux lancer un nouveau défi quand tu veux.',
    best: 'Meilleurs scores ici', who: 'Ce tableau montre les joueurs de cet appareil et tes meilleurs défis d’avant. Il n’y a personne d’autre.',
  },

  you: {
    title: 'Toi', players: 'Joueurs', name: 'Un nom, si tu veux', nameLabel: 'Ton nom, si tu veux',
    faces: 'Têtes', frames: 'Cadres', things: 'Sur ta carte', earned: 'Tout ici se gagne en jouant et reste à toi. Rien n’est à vendre.',
    newOne: { face: 'Une nouvelle tête', frame: 'Un nouveau cadre', thing: 'Pour ta carte' }, isNew: 'nouveau',
    notYet: (name, todo, have, need) => `${name}, pas encore. ${todo} : ${have} sur ${need}`,
    fullWeek: 'Une semaine complète !', nextWeek: 'La suivante commence le prochain jour où tu joues.', week: (n, all) => `${n} jours sur ${all}`,
    todayDone: 'C’est fait pour aujourd’hui.', playToday: 'Finis une grille aujourd’hui.',
    moreForWeek: (n) => (n === 1 ? 'Encore un jour pour compléter la semaine.' : `Encore ${n} jours pour compléter la semaine.`),
    missed: 'Un jour sans jouer ? Tu ne perds rien.',
    goals: {
      levels: (n) => `Gagne ${n} niveaux`, weeks: (n) => (n === 1 ? 'Complète ta semaine une fois' : `Complète ta semaine ${n} fois`), dailies: (n) => `Finis ${n} grilles du jour`, contest: (n) => `Marque ${n} points en un défi`,
    },
  },

  players: {
    title: 'Qui joue ?', nameless: (n) => `Joueur ${n}`, playing: 'En jeu', playingNow: 'joue en ce moment', add: 'Ajouter un joueur', own: 'Chaque joueur a ses niveaux, ses réglages et ses trésors. Ils restent sur cet appareil.',
    fresh: 'Un nouveau joueur', freshAbout: (name) => `La partie commence au niveau 1. Celle de ${name} est gardée, et tu peux y revenir ici.`, addIt: 'Ajouter',
    remove: (name) => `Supprimer ${name}`, removeAsk: (name) => `Supprimer ${name} ?`, removeAbout: (name) => `Les niveaux et les trésors de ${name} seront perdus pour toujours.`, removeIt: 'Supprimer', removed: (name, next) => `${name} est supprimé. C’est maintenant ${next} qui joue.`,
  },

  options: {
    music: 'Musique', sound: 'Effets sonores', vibration: 'Vibrations', patterns: 'Dessins sur les couleurs', patternsAbout: 'Aide quand des couleurs se ressemblent.', noteAround: 'Barrer pour moi', noteAroundAbout: 'Barre les cases bloquées.',
    lessMovement: 'Moins de mouvement', slowTaps: 'Double toucher plus lent', slowTapsAbout: 'Plus de temps pour toucher la deuxième fois.', bigger: 'Grilles plus grandes', biggerAbout: 'Désactive pour revenir aux grilles habituelles. Une grille commencée reste.',
    language: 'Langue', asPhone: 'Comme cet appareil', grownUps: 'Espace parents',
    private: 'Pas de pub, pas de compte, rien n’est collecté. Tout reste sur cet appareil si un adulte ne le partage pas.',
    over: 'Repartir de zéro', overAsk: 'Repartir de zéro ?', overAbout: (name) => `${name} revient au niveau 1. Les résultats du jour, les défis et les trésors de ${name} seront perdus pour toujours.`,
  },

  sum: { wrong: 'Pas tout à fait. En voici un autre.', right: (label) => `Exact. Tu peux maintenant toucher « ${label} ».`, ask: 'Un calcul pour un adulte :', label: (a, b) => `${a} fois ${b}` },

  keep: {
    title: 'Mettre la partie à l’abri',
    why: 'Enregistre la partie de tous les joueurs dans un fichier. Si cet appareil casse ou si tu en changes, ouvre le fichier sur l’autre.',
    save: 'Enregistrer un fichier', saveAbout: 'Le fichier contient le nom, les niveaux et les trésors de chaque joueur. Il ne va que là où tu le mets.', saved: 'Si tu l’as enregistré, vérifie que le fichier est bien là où tu le voulais.',
    load: 'Ouvrir un fichier', wrongFile: 'Ce fichier ne vient pas de ce jeu. Rien n’a changé.', newerFile: 'Ce fichier vient d’une version plus récente du jeu. Mets le jeu à jour, puis réessaie.',
    loadAsk: 'Charger cette partie ?', from: (date) => `Enregistrée le ${date}.`, loadAbout: 'Elle remplace tous les joueurs présents sur cet appareil. On ne peut pas revenir en arrière. Enregistre-les d’abord si tu veux les garder.', loadIt: 'Charger', loaded: 'C’est chargé. Chacun retrouve sa partie.',
    who: (name, level) => `${name}, niveau ${level}`,
  },

  share: {
    daily: 'Partager ce résultat', dailyAbout: 'Ceci ouvre le menu de partage de ton appareil avec ton temps. La solution n’est jamais montrée.', go: 'Partager',
    friend: 'En parler à quelqu’un', friendAbout: 'Ceci ouvre le menu de partage de ton appareil avec un lien vers le jeu.', copied: 'Copié. Tu peux le coller dans un message.',
    feedback: 'Donner un avis', feedbackAbout: 'Merci de ne pas donner de noms : tout le monde peut lire ce que tu écris. Une page publique s’ouvre dans le navigateur, et il faut un compte GitHub gratuit pour y écrire.', open: 'Ouvrir la page',
  },

  about: {
    title: 'À propos', version: (v) => `Version ${v}`,
    private: 'Rien de ce que tu fais dans ce jeu n’est collecté, et rien ne quitte cet appareil si un adulte ne le partage pas. Il n’y a ni pub, ni compte, ni rien à acheter.',
    privacy: 'Vie privée', credits: 'Crédits', free: 'Ce jeu est libre et ouvert. Tout le monde peut lire, copier et modifier son code, sous licence MIT.', code: 'Voir le code',
    licences: 'Licences', licencesAbout: 'Ce jeu s’appuie sur le travail de beaucoup d’autres personnes. Voici leurs licences, en anglais.',
  },
};
