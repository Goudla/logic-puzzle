import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const pt: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'Não deu certo. Nada mudou.',
  back: 'Voltar', home: 'Início', close: 'Fechar', cancel: 'Cancelar', done: 'Pronto', settings: 'Ajustes', play: 'Jogar', hint: 'Dica', skip: 'Pular', now: 'agora', today: 'Hoje', fresh: 'Novo', hard: 'Difícil',
  level: (n) => `Nível ${n}`,
  of: (n, all) => `${n} de ${all}`,
  points: (n) => `${n} ${n < 2 ? 'ponto' : 'pontos'}`,
  pointsUnder: (n) => (n < 2 ? 'ponto' : 'pontos'),
  hours: (h, min) => (h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time) => `${/^1 /.test(time) ? 'Falta' : 'Faltam'} ${time}`,

  main: {
    you: 'Você', somethingNew: 'novidade',
    weekDone: (n, all) => `${n} de ${all} dias feitos.`,
    toWeek: (days) => `Semana completa em ${days} ${days === 1 ? 'dia' : 'dias'}`,
    weekFull: 'Sua semana está completa!',
    forContest: (n) => `Nível ${n}, para o seu desafio`,
    daily: 'Do dia', dailyFrom: (n) => `Abre depois do nível ${n}`, dailyDone: (time) => `Feito em ${time}`, dailyNew: 'Tem um novo hoje',
    contest: 'Desafio', contestIdle: '24 horas', timeUp: 'Acabou o tempo!',
  },

  learn: {
    title: 'Como jogar', step: (n, all) => `Passo ${n} de ${all}`,
    marked: (where) => `Marcado: ${where}`,
    allThere: 'É só isso.', onceMore: 'Mais um toque, rápido!',
    astray: (many) => (many ? 'Ainda não. Use as casas tracejadas.' : 'Ainda não. Use a casa tracejada.'),
    another: 'Tente outra casa.',
    toGame: 'Voltar ao jogo', toFirst: 'Jogar o nível 1', next: 'Próximo passo',
    now: 'você está aprendendo', later: 'Uma regra para aprender',
  },

  board: {
    square: (row, column, land, state) => `Linha ${row}, coluna ${column}, ${land}, ${state}`,
    at: (row, column) => `linha ${row}, coluna ${column}`,
    empty: 'vazia', crossed: 'riscada', markedOut: 'marcada para riscar', wrongPlace: 'no lugar errado',
    cross: 'Riscar', clear: 'Apagar',
    back: 'Desfeito', cleared: (where) => `Apagado: ${where}`, crossedAt: (where) => `Riscado: ${where}`,
  },

  playing: {
    score: 'Pontos', daily: 'Do dia', level: 'Nível', aHardOne: 'um difícil', hardLevel: 'Nível difícil',
    livesLeft: (n) => `Vidas: ${n}.`, livesOf: (n, all) => `Vidas: ${n} de ${all}`,
    rules: 'As regras.', broken: (rules) => `Fora da regra agora: ${rules}.`, toDo: (lands) => `Faltam: ${lands}`, nothing: 'nenhuma',
    notHere: 'Aqui não', tooClose: 'Perto demais!', rowTaken: 'Linha ocupada!', columnTaken: 'Coluna ocupada!', tapUndo: 'Toque em Desfazer', halfway: 'Metade feita!', nothingToUndo: 'Nada para desfazer', undosUsed: 'Já usou os dois',
    runOf: (n) => `${n} certos seguidos`, runOver: 'Sua sequência recomeça.', noRule: 'Nenhuma regra foi quebrada ainda, mas assim os outros não cabem.', larger: 'Regras maiores', noMistakes: 'sem erro', allCrossed: 'Tudo riscado', oneCrossed: 'Este está pronto',
    goOn: 'Continuar', keepGoing: 'Continuar', sameBoard: 'Mesmo tabuleiro', startAgain: 'Recomeçar', emptyBoard: 'Tabuleiro vazio',
    clears: 'Isto limpa o tabuleiro inteiro.', clearIt: 'Sim, limpar', keepPlaying: 'Continuar',
  },

  helpers: {
    undo: 'Desfazer', undosLeft: (n) => `Erros que você ainda pode desfazer: ${n}.`, ruleOut: 'Riscar 3', placeOne: 'Achar um', from: (name, n) => `${name}, a partir do nível ${n}`,
    lessons: { ruleOut: 'Novo! “Riscar 3” risca três casas erradas para você. Experimente.', placeOne: 'Novo! “Achar um” mostra uma casa certa. Experimente.', hint: 'Novo! “Dica” mostra o próximo passo e diz por quê. Experimente.' },
    clear: (n) => (n === 1 ? 'Apagar' : 'Apagar todas'), cross: (n) => (n === 1 ? 'Riscar' : 'Riscar todas'),
    wrongCrosses: (n) => (n === 1 ? 'Esta cruz está no lugar errado.' : `Estas ${n} cruzes estão no lugar errado.`),
  },

  finish: {
    dailyDone: 'Tabuleiro do dia feito!', levelDone: (n) => `Nível ${n} feito!`, next: 'Próximo nível',
    time: 'seu tempo', best: 'seu melhor', daysIn: (month) => `dias em ${month}`, score: 'pontos', inARow: 'certos seguidos', levels: 'níveis seguidos',
    contestPoints: (n) => (n < 2 ? 'ponto no desafio' : 'pontos no desafio'),
    soFar: (n) => `Desafio até agora: ${n} ${n < 2 ? 'ponto' : 'pontos'}`, bestYet: 'Seu melhor desafio!',
    timeUp: (n) => `Acabou o tempo! Seu desafio terminou com ${n} ${n < 2 ? 'ponto' : 'pontos'}.`,
    newOne: { face: 'Uma cara nova!', frame: 'Uma moldura nova!', thing: 'Novo no seu mapa!' }, newOnes: 'Coisas novas!',
    bigger: { why: (n) => `${n} níveis sem ajuda e sem erros!`, ask: 'Quer tabuleiros maiores e mais difíceis a partir de agora? Dá para voltar atrás nos ajustes.', yes: 'Sim, maiores', no: 'Continuar como antes' },
    todayShort: 'Hoje', yourDays: 'Seus dias. Mais curto é mais rápido.', times: (all) => `Seus tempos. ${all}`, first: 'É o seu primeiro. O próximo terá um tempo para bater.',
  },

  days: {
    title: 'Tabuleiros diários', sizes: (n) => `${n} por ${n}`, levels: ['para começar', 'fácil', 'médio', 'complicado', 'feroz'], same: 'É o mesmo para todos.', none: 'Uma atualização traz mais tabuleiros diários. Os níveis nunca acabam.',
    todayAnd: (today, best) => `Hoje: ${today}. Seu melhor: ${best}`, fastest: (time) => `Seu melhor: ${time}`, again: 'Jogar de novo',
    earlier: 'Mês anterior', later: 'Próximo mês', doneOf: (n, all) => `${n} de ${all} dias feitos`, open: 'Dias passados ficam abertos.',
    today: 'hoje', doneIn: (time) => `feito em ${time}`, notPlayed: 'não jogado',
  },

  contest: {
    title: 'Desafio de 24 horas', play: (n) => `Jogar o nível ${n}`, how: 'Quantos pontos em 24 horas?', again: 'Mais uma vez?', start: 'Começar minhas 24 horas',
    asleep: 'O relógio continua enquanto você dorme. Você pode começar outro desafio quando quiser.',
    best: 'Melhores pontuações aqui', who: 'Nesta tabela estão os jogadores deste aparelho e seus melhores desafios anteriores. Mais ninguém.',
  },

  you: {
    title: 'Você', players: 'Jogadores', name: 'Um nome, se quiser', nameLabel: 'Seu nome, se quiser',
    faces: 'Caras', frames: 'Molduras', things: 'No seu mapa', earned: 'Tudo aqui se ganha jogando e é seu para sempre. Nada está à venda.',
    newOne: { face: 'Uma cara nova', frame: 'Uma moldura nova', thing: 'Para o seu mapa' }, isNew: 'novo',
    notYet: (name, todo, have, need) => `${name}, ainda não. ${todo}: ${have} de ${need}`,
    fullWeek: 'Semana completa!', nextWeek: 'A próxima começa no próximo dia em que você jogar.', week: (n, all) => `${n} de ${all} dias`,
    todayDone: 'Hoje já foi.', playToday: 'Termine um tabuleiro hoje.',
    moreForWeek: (n) => (n === 1 ? 'Falta um dia para completar a semana.' : `Faltam ${n} dias para completar a semana.`),
    missed: 'Pulou um dia? Você não perde nada.',
    goals: {
      levels: (n) => `Vença ${n} níveis`, weeks: (n) => (n === 1 ? 'Complete uma semana' : `Complete ${n} semanas`), dailies: (n) => `Faça ${n} tabuleiros diários`, contest: (n) => `Faça ${n} pontos em um desafio`,
    },
  },

  players: {
    title: 'Quem está jogando?', nameless: (n) => `Jogador ${n}`, playing: 'Jogando', playingNow: 'jogando agora', add: 'Adicionar jogador', own: 'Cada jogador tem seus próprios níveis, ajustes e coisas. Tudo fica neste aparelho.',
    fresh: 'Um novo jogador', freshAbout: (name) => `Começa no nível 1. O jogo de ${name} fica salvo, e você pode voltar para ele aqui.`, addIt: 'Adicionar',
    remove: (name) => `Apagar ${name}`, removeAsk: (name) => `Apagar ${name}?`, removeAbout: (name) => `Todos os níveis e coisas de ${name} serão perdidos para sempre.`, removeIt: 'Apagar', removed: (name, next) => `${name} não está mais aqui. Agora é a vez de ${next}.`,
  },

  options: {
    music: 'Música', sound: 'Efeitos sonoros', vibration: 'Vibração', patterns: 'Desenhos nas cores', patternsAbout: 'Ajuda quando as cores são parecidas.', noteAround: 'Riscar por mim', noteAroundAbout: 'Risca as casas bloqueadas.',
    lessMovement: 'Menos movimento', slowTaps: 'Toque duplo mais lento', slowTapsAbout: 'Mais tempo para o segundo toque.', bigger: 'Tabuleiros maiores', biggerAbout: 'Desligue para voltar aos de sempre. Um tabuleiro começado fica.',
    language: 'Idioma', asPhone: 'O deste aparelho', grownUps: 'Para adultos',
    private: 'Sem anúncios, sem contas, sem coleta de dados. Tudo fica neste aparelho se um adulto não compartilhar.',
    over: 'Começar do zero', overAsk: 'Começar do zero?', overAbout: (name) => `${name} volta ao nível 1. Todos os resultados diários, desafios e coisas de ${name} serão perdidos para sempre.`,
  },

  sum: { wrong: 'Quase. Aqui vai outra.', right: (label) => `Certo. Agora toque em “${label}”.`, ask: 'Uma conta para um adulto:', label: (a, b) => `${a} vezes ${b}` },

  keep: {
    title: 'Salvar o jogo',
    why: 'Salve o jogo de todos os jogadores em um arquivo. Se este aparelho quebrar ou você tiver um novo, abra o arquivo lá.',
    save: 'Salvar em um arquivo', saveAbout: 'O arquivo tem o nome, os níveis e as coisas de cada jogador. Ele só vai para onde você colocar.', saved: 'Se você salvou, confira se o arquivo está onde você queria.',
    load: 'Abrir um arquivo', wrongFile: 'Este arquivo não é deste jogo. Nada mudou.', newerFile: 'Este arquivo é de uma versão mais nova do jogo. Atualize o jogo e tente de novo.',
    loadAsk: 'Carregar este jogo?', from: (date) => `Salvo em ${date}.`, loadAbout: 'Ele substitui todos os jogadores que estão agora neste aparelho. Não dá para desfazer. Salve antes, se quiser guardar.', loadIt: 'Carregar', loaded: 'Carregado. Todo mundo está de volta onde estava.',
    who: (name, level) => `${name}, nível ${level}`,
  },

  share: {
    daily: 'Compartilhar este resultado', dailyAbout: 'Abre o menu de compartilhar do aparelho com o seu tempo. A solução nunca aparece.', go: 'Compartilhar',
    friend: 'Contar para alguém', friendAbout: 'Abre o menu de compartilhar do aparelho com um link para o jogo.', copied: 'Copiado. Você pode colar em uma mensagem.',
    feedback: 'Enviar um comentário', feedbackAbout: 'Por favor, não coloque nomes: qualquer pessoa pode ler o que você escrever. Uma página pública abre no navegador, e para escrever é preciso ter uma conta gratuita no GitHub.', open: 'Abrir a página',
  },

  about: {
    title: 'Sobre', version: (v) => `Versão ${v}`,
    private: 'Nada do que você faz neste jogo é coletado, e nada sai deste aparelho se um adulto não compartilhar. Não há anúncios, contas nem nada para comprar.',
    privacy: 'Privacidade', credits: 'Créditos', free: 'Este jogo é livre e aberto. Qualquer pessoa pode ler, copiar e mudar o código, sob a licença MIT.', code: 'Ver o código',
    licences: 'Licenças', licencesAbout: 'Este jogo se apoia no trabalho de muitas outras pessoas. Estas são as licenças delas, em inglês.',
  },
};
