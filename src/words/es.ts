import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const es: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'No ha funcionado. No ha cambiado nada.',
  back: 'Atrás', home: 'Inicio', close: 'Cerrar', cancel: 'Cancelar', done: 'Listo', settings: 'Ajustes', play: 'Jugar', hint: 'Pista', skip: 'Saltar', now: 'ahora', today: 'Hoy', fresh: 'Nuevo', hard: 'Difícil',
  level: (n) => `Nivel ${n}`,
  of: (n, all) => `${n} de ${all}`,
  points: (n) => `${n} ${n === 1 ? 'punto' : 'puntos'}`,
  pointsUnder: (n) => (n === 1 ? 'punto' : 'puntos'),
  hours: (h, min) => (h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time) => `${/^1 /.test(time) ? 'Queda' : 'Quedan'} ${time}`,

  main: {
    you: 'Tú', somethingNew: 'algo nuevo',
    weekDone: (n, all) => `${n} de ${all} días hechos.`,
    toWeek: (days) => `Semana completa en ${days} ${days === 1 ? 'día' : 'días'}`,
    weekFull: '¡Tu semana está completa!',
    forContest: (n) => `Nivel ${n}, para tu reto`,
    daily: 'Del día', dailyFrom: (n) => `Se abre tras el nivel ${n}`, dailyDone: (time) => `Hecho en ${time}`, dailyNew: 'Hoy hay uno nuevo',
    contest: 'Reto', contestIdle: '24 horas', timeUp: '¡Se acabó el tiempo!',
  },

  learn: {
    title: 'Cómo se juega', step: (n, all) => `Paso ${n} de ${all}`,
    marked: (where) => `Marcado: ${where}`,
    allThere: 'Eso es todo.', onceMore: '¡Un toque más, rápido!',
    astray: (many) => (many ? 'Todavía no. Usa las casillas punteadas.' : 'Todavía no. Usa la casilla punteada.'),
    another: 'Prueba otra casilla.',
    toGame: 'Volver al juego', toFirst: 'Jugar el nivel 1', next: 'Siguiente paso',
    now: 'la estás aprendiendo', later: 'Una regla por aprender',
  },

  board: {
    square: (row, column, land, state) => `Fila ${row}, columna ${column}, ${land}, ${state}`,
    at: (row, column) => `fila ${row}, columna ${column}`,
    empty: 'vacía', crossed: 'tachada', markedOut: 'marcada para tachar', wrongPlace: 'en el lugar equivocado',
    cross: 'Tachar', clear: 'Borrar',
    back: 'Deshecho', cleared: (where) => `Borrado: ${where}`, crossedAt: (where) => `Tachado: ${where}`,
  },

  playing: {
    score: 'Puntos', daily: 'Del día', level: 'Nivel', aHardOne: 'uno difícil', hardLevel: 'Nivel difícil',
    livesLeft: (n) => `Vidas: ${n}.`, livesOf: (n, all) => `Vidas: ${n} de ${all}`,
    rules: 'Las reglas.', broken: (rules) => `Ahora no se cumple: ${rules}.`, toDo: (lands) => `Faltan: ${lands}`, nothing: 'nada',
    notHere: 'Aquí no', tooClose: '¡Muy cerca!', rowTaken: '¡Fila ocupada!', columnTaken: '¡Columna ocupada!', tapUndo: 'Toca Deshacer', halfway: '¡A la mitad!', nothingToUndo: 'Nada que deshacer', undosUsed: 'Ya usaste los dos',
    runOf: (n) => `${n} aciertos seguidos`, runOver: 'Tu racha vuelve a empezar.', noRule: 'Aún no rompe ninguna regla, pero así los demás no caben.', larger: 'Reglas más grandes', noMistakes: 'sin fallos', allCrossed: 'Todo tachado', oneCrossed: 'Este ya está',
    goOn: 'Continuar', keepGoing: 'Seguir', sameBoard: 'Mismo tablero', startAgain: 'Repetir', emptyBoard: 'Tablero vacío',
    clears: 'Esto borra todo el tablero.', clearIt: 'Sí, borrar', keepPlaying: 'Seguir jugando',
  },

  helpers: {
    undo: 'Deshacer', undosLeft: (n) => `Errores que aún puedes deshacer: ${n}.`, ruleOut: 'Tachar 3', placeOne: 'Ver una', from: (name, n) => `${name}, desde el nivel ${n}`,
    lessons: { ruleOut: '¡Nuevo! «Tachar 3» tacha por ti tres casillas equivocadas. Pruébalo.', placeOne: '¡Nuevo! «Ver una» te enseña una casilla correcta. Pruébalo.', hint: '¡Nuevo! «Pista» te enseña el siguiente paso y dice por qué. Pruébalo.' },
    clear: (n) => (n === 1 ? 'Borrarla' : 'Borrarlas'), cross: (n) => (n === 1 ? 'Tacharla' : 'Tacharlas'),
    wrongCrosses: (n) => (n === 1 ? 'Esta cruz está en el lugar equivocado.' : `Estas ${n} cruces están en lugares equivocados.`),
  },

  finish: {
    dailyDone: '¡Tablero del día hecho!', levelDone: (n) => `¡Nivel ${n} hecho!`, next: 'Siguiente nivel',
    time: 'tu tiempo', best: 'tu récord', daysIn: (month) => `días en ${month}`, score: 'puntos', inARow: 'aciertos seguidos', levels: 'niveles seguidos',
    contestPoints: (n) => (n === 1 ? 'punto del reto' : 'puntos del reto'),
    soFar: (n) => `Reto hasta ahora: ${n} ${n === 1 ? 'punto' : 'puntos'}`, bestYet: '¡Tu mejor reto!',
    timeUp: (n) => `¡Se acabó el tiempo! Tu reto terminó con ${n} ${n === 1 ? 'punto' : 'puntos'}.`,
    newOne: { face: '¡Una cara nueva!', frame: '¡Un marco nuevo!', thing: '¡Nuevo en tu mapa!' }, newOnes: '¡Cosas nuevas!',
    bigger: { why: (n) => `¡${n} niveles sin ayuda y sin fallos!`, ask: '¿Quieres tableros más grandes y difíciles a partir de ahora? Puedes volver atrás en Ajustes.', yes: 'Sí, más grandes', no: 'Seguir como hasta ahora' },
    todayShort: 'Hoy', yourDays: 'Tus días. Más corto es más rápido.', times: (all) => `Tus tiempos. ${all}`, first: 'Es el primero. El próximo tendrá un tiempo que superar.',
  },

  days: {
    title: 'Tableros diarios', sizes: (n) => `${n} por ${n}`, levels: ['para empezar', 'fácil', 'medio', 'complicado', 'feroz'], same: 'Todos reciben el mismo.', none: 'Una actualización trae más tableros diarios. Los niveles nunca se acaban.',
    todayAnd: (today, best) => `Hoy: ${today}. Tu récord: ${best}`, fastest: (time) => `Tu récord: ${time}`, again: 'Jugar otra vez',
    earlier: 'Mes anterior', later: 'Mes siguiente', doneOf: (n, all) => `${n} de ${all} días hechos`, open: 'Los días pasados siguen abiertos.',
    today: 'hoy', doneIn: (time) => `hecho en ${time}`, notPlayed: 'sin jugar',
  },

  contest: {
    title: 'Reto de 24 horas', play: (n) => `Jugar el nivel ${n}`, how: '¿Cuántos puntos en 24 horas?', again: '¿Otra vez?', start: 'Empezar mis 24 horas',
    asleep: 'El reloj sigue corriendo mientras duermes. Puedes empezar otro reto cuando quieras.',
    best: 'Mejores puntuaciones aquí', who: 'En esta tabla están los jugadores de este dispositivo y tus mejores retos anteriores. No hay nadie más.',
  },

  you: {
    title: 'Tú', players: 'Jugadores', name: 'Un nombre, si quieres', nameLabel: 'Tu nombre, si quieres',
    faces: 'Caras', frames: 'Marcos', things: 'En tu mapa', earned: 'Todo esto se gana jugando y es tuyo para siempre. Nada está a la venta.',
    newOne: { face: 'Una cara nueva', frame: 'Un marco nuevo', thing: 'Para tu mapa' }, isNew: 'nuevo',
    notYet: (name, todo, have, need) => `${name}, todavía no. ${todo}: ${have} de ${need}`,
    fullWeek: '¡Semana completa!', nextWeek: 'La próxima empieza el siguiente día que juegues.', week: (n, all) => `${n} de ${all} días`,
    todayDone: 'Hoy ya está.', playToday: 'Termina hoy un tablero.',
    moreForWeek: (n) => (n === 1 ? 'Falta un día para completar la semana.' : `Faltan ${n} días para completar la semana.`),
    missed: '¿Te saltas un día? No pierdes nada.',
    goals: {
      levels: (n) => `Gana ${n} niveles`, weeks: (n) => (n === 1 ? 'Completa tu semana una vez' : `Completa tu semana ${n} veces`), dailies: (n) => `Haz ${n} tableros diarios`, contest: (n) => `Consigue ${n} puntos en un reto`,
    },
  },

  players: {
    title: '¿Quién juega?', nameless: (n) => `Jugador ${n}`, playing: 'Jugando', playingNow: 'jugando ahora', add: 'Añadir jugador', own: 'Cada jugador tiene sus propios niveles, ajustes y cosas. Se quedan en este dispositivo.',
    fresh: 'Un jugador nuevo', freshAbout: (name) => `Empieza en el nivel 1. La partida de ${name} queda a salvo y puedes volver aquí para cambiar.`, addIt: 'Añadir',
    remove: (name) => `Borrar a ${name}`, removeAsk: (name) => `¿Borrar a ${name}?`, removeAbout: (name) => `Todos los niveles y las cosas de ${name} se perderán para siempre.`, removeIt: 'Borrar', removed: (name, next) => `Se ha borrado a ${name}. Ahora juega ${next}.`,
  },

  options: {
    music: 'Música', sound: 'Efectos de sonido', vibration: 'Vibración', patterns: 'Dibujos en los colores', patternsAbout: 'Ayuda cuando los colores se parecen.', noteAround: 'Tachar por mí', noteAroundAbout: 'Tacha las casillas bloqueadas.',
    lessMovement: 'Menos movimiento', slowTaps: 'Doble toque más lento', slowTapsAbout: 'Más tiempo para el segundo toque.', bigger: 'Tableros más grandes', biggerAbout: 'Apágalo para volver a los de siempre. Un tablero empezado se queda.',
    language: 'Idioma', asPhone: 'El de este dispositivo', grownUps: 'Para adultos',
    private: 'Sin anuncios, sin cuentas y sin recoger datos. Todo se queda en este dispositivo si un adulto no lo comparte.',
    over: 'Empezar de cero', overAsk: '¿Empezar de cero?', overAbout: (name) => `${name} vuelve al nivel 1. Todos los resultados diarios, los retos y las cosas de ${name} se perderán para siempre.`,
  },

  sum: { wrong: 'Casi. Aquí tienes otra.', right: (label) => `Correcto. Ya puedes pulsar «${label}».`, ask: 'Una cuenta para un adulto:', label: (a, b) => `${a} por ${b}` },

  keep: {
    title: 'Guardar la partida',
    why: 'Guarda la partida de todos los jugadores en un archivo. Si este dispositivo se rompe o tienes uno nuevo, abre allí el archivo.',
    save: 'Guardar en un archivo', saveAbout: 'El archivo contiene el nombre, los niveles y las cosas de cada jugador. Solo va adonde tú lo pongas.', saved: 'Si lo has guardado, comprueba que el archivo está donde querías.',
    load: 'Abrir un archivo', wrongFile: 'Ese archivo no es de este juego. No ha cambiado nada.', newerFile: 'Ese archivo es de una versión más nueva del juego. Actualiza el juego y prueba otra vez.',
    loadAsk: '¿Cargar esta partida?', from: (date) => `Guardada el ${date}.`, loadAbout: 'Sustituye a todos los jugadores que hay ahora en este dispositivo. No se puede deshacer. Guárdalos antes si quieres conservarlos.', loadIt: 'Cargar', loaded: 'Cargada. Todos vuelven a estar donde estaban.',
    who: (name, level) => `${name}, nivel ${level}`,
  },

  share: {
    daily: 'Compartir este resultado', dailyAbout: 'Abre el menú de compartir de tu dispositivo con tu tiempo. Nunca enseña la solución.', go: 'Compartir',
    friend: 'Contárselo a alguien', friendAbout: 'Abre el menú de compartir de tu dispositivo con un enlace al juego.', copied: 'Copiado. Puedes pegarlo en un mensaje.',
    feedback: 'Enviar comentarios', feedbackAbout: 'No pongas nombres, por favor: cualquiera puede leer lo que escribas. Se abre una página pública en el navegador y para escribir hace falta una cuenta gratuita de GitHub.', open: 'Abrir la página',
  },

  about: {
    title: 'Acerca de', version: (v) => `Versión ${v}`,
    private: 'No se recoge nada de lo que haces en este juego, y nada sale de este dispositivo si un adulto no lo comparte. No hay anuncios, ni cuentas, ni nada que comprar.',
    privacy: 'Privacidad', credits: 'Créditos', free: 'Este juego es libre y abierto. Cualquiera puede leer, copiar y cambiar su código, con la licencia MIT.', code: 'Ver el código',
    licences: 'Licencias', licencesAbout: 'Este juego se apoya en el trabajo de muchas otras personas. Estas son sus licencias, en inglés.',
  },
};
