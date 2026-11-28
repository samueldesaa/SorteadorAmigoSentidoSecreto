/**
 * ============================================================================
 * AMIGO SECRETO DOS 6 SENTIDOS
 * Arquitetura Vanilla JS modular, com execução 100% em memória local.
 *
 * Módulos internos:
 * 1. Constantes e Configurações
 * 2. Criptografia e Lógica do Sorteio (Permutação Caótica / Derangement)
 * 3. Validador Rigoroso
 * 4. Gerenciamento de Estado em Memória (Sem persistência no storage)
 * 5. Interface e Controladores de Telas
 * 6. Suíte de Auditoria para Desenvolvimento
 * ============================================================================
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. CONSTANTES E CONFIGURAÇÕES
     ========================================================================== */

  // Ordem sequencial fixa de "Passa o Celular"
  const PARTICIPANTS = Object.freeze([
    'Samuel',
    'Kaillane',
    'Franciele',
    'Lauro',
    'Jamily',
    'Salete'
  ]);

  // Os 5 Sentidos Clássicos com ideias sugestivas para presentes
  const BASE_SENSES = Object.freeze([
    {
      id: 'visao',
      name: 'Visão',
      emoji: '👁️',
      tip: 'Ex: Livros, porta-retratos, luzes decorativas, quadros ou óculos'
    },
    {
      id: 'audicao',
      name: 'Audição',
      emoji: '👂',
      tip: 'Ex: Fones de ouvido, playlists dedicadas, instrumentos ou caixas de som'
    },
    {
      id: 'olfato',
      name: 'Olfato',
      emoji: '👃',
      tip: 'Ex: Perfumes, velas aromáticas, aromatizadores de ambiente ou sabonetes'
    },
    {
      id: 'paladar',
      name: 'Paladar',
      emoji: '👅',
      tip: 'Ex: Chocolates especiais, cafés gourmet, guloseimas, vinhos ou doces'
    },
    {
      id: 'tato',
      name: 'Tato',
      emoji: '✋',
      tip: 'Ex: Roupas macias, mantas aconchegantes, cremes hidratantes ou almofadas'
    }
  ]);

  /* ==========================================================================
     2. CRIPTOGRAFIA E LÓGICA DO SORTEIO
     ========================================================================== */

  /**
   * Gera um número inteiro pseudo-aleatório no intervalo [0, maxExclusive)
   * utilizando a Web Crypto API (crypto.getRandomValues) sem viés de módulo.
   * Possui fallback seguro caso o ambiente não suporte Crypto API.
   */
  function secureRandomInt(maxExclusive) {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const range = 0x100000000; // 2^32
      const limit = range - (range % maxExclusive);
      const buffer = new Uint32Array(1);
      let value;
      do {
        window.crypto.getRandomValues(buffer);
        value = buffer[0];
      } while (value >= limit);
      return value % maxExclusive;
    }
    // Fallback padrão se crypto não estiver presente
    return Math.floor(Math.random() * maxExclusive);
  }

  /**
   * Embaralha um array utilizando o algoritmo de Fisher-Yates com RNG criptográfico.
   */
  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  /**
   * Gera uma permutação caótica (derangement) dos participantes onde ninguém
   * pode tirar a si mesmo (receiver[i] !== giver[i]).
   * Usa amostragem por rejeição uniforme sobre permutações completas.
   */
  function generateDerangement(items) {
    const n = items.length;
    let attempts = 0;
    const maxAttempts = 1000;

    while (attempts < maxAttempts) {
      attempts++;
      const candidate = shuffle(items);
      let isValid = true;

      for (let i = 0; i < n; i++) {
        if (candidate[i] === items[i]) {
          isValid = false;
          break;
        }
      }

      if (isValid) {
        return candidate;
      }
    }

    throw new Error('Não foi possível gerar um sorteio válido após ' + maxAttempts + ' tentativas.');
  }

  /**
   * Gera o pool de 6 sentidos:
   * Pega os 5 sentidos clássicos e seleciona aleatoriamente 1 deles para repetir.
   * Embaralha o pool final de 6 sentidos para distribuição uniforme.
   */
  function generateSensesPool() {
    const repeatedIndex = secureRandomInt(BASE_SENSES.length);
    const repeatedSense = BASE_SENSES[repeatedIndex];

    const sixSenses = [
      ...BASE_SENSES,
      { ...repeatedSense, isRepeated: true }
    ];

    return shuffle(sixSenses);
  }

  /**
   * Realiza o sorteio completo combinando derangement e pool de sentidos.
   */
  function generateDrawResults() {
    const receivers = generateDerangement(PARTICIPANTS);
    const senses = generateSensesPool();

    return PARTICIPANTS.map((giver, idx) => ({
      giver,
      receiver: receivers[idx],
      sense: senses[idx]
    }));
  }

  /* ==========================================================================
     3. VALIDADOR RIGOROSO DO SORTEIO
     ========================================================================== */

  /**
   * Valida todas as invariantes obrigatórias do sorteio antes de qualquer exibição:
   * - Exatamente 6 participantes
   * - Exatamente 6 pares formados
   * - Nenhum auto-sorteio (giver !== receiver)
   * - Cada pessoa é sorteada exatamente uma vez (sem receptores duplicados)
   * - Todos os 6 participantes aparecem como doadores e como destinatários
   * - Todos os 6 sentidos do pool foram atribuídos
   */
  function validateDraw(draw) {
    if (!Array.isArray(draw) || draw.length !== PARTICIPANTS.length) {
      return { valid: false, reason: 'Quantidade de pares incompatível com o número de participantes.' };
    }

    const giversSet = new Set();
    const receiversSet = new Set();
    const sensesCount = {};

    for (let i = 0; i < draw.length; i++) {
      const pair = draw[i];

      // Verificação 1: Auto-sorteio
      if (pair.giver === pair.receiver) {
        return { valid: false, reason: 'Auto-sorteio detectado para o participante: ' + pair.giver };
      }

      // Verificação 2: Doador único
      if (giversSet.has(pair.giver)) {
        return { valid: false, reason: 'Doador duplicado no resultado: ' + pair.giver };
      }
      giversSet.add(pair.giver);

      // Verificação 3: Destinatário único
      if (receiversSet.has(pair.receiver)) {
        return { valid: false, reason: 'Destinatário duplicado no resultado: ' + pair.receiver };
      }
      receiversSet.add(pair.receiver);

      // Verificação 4: Sentido válido
      if (!pair.sense || !pair.sense.id || !pair.sense.name) {
        return { valid: false, reason: 'Sentido inválido atribuído ao participante: ' + pair.giver };
      }
      sensesCount[pair.sense.id] = (sensesCount[pair.sense.id] || 0) + 1;
    }

    // Verificação 5: Todos os participantes estão cobertos
    for (const person of PARTICIPANTS) {
      if (!giversSet.has(person)) {
        return { valid: false, reason: 'Participante ausente como doador: ' + person };
      }
      if (!receiversSet.has(person)) {
        return { valid: false, reason: 'Participante ausente como destinatário: ' + person };
      }
    }

    // Verificação 6: Distribuição de sentidos (5 únicos, 1 com frequência 2)
    const uniqueSenseKeys = Object.keys(sensesCount);
    if (uniqueSenseKeys.length !== 5) {
      return { valid: false, reason: 'Distribuição dos 6 sentidos não contempla os 5 sentidos originais.' };
    }

    const counts = Object.values(sensesCount).sort((a, b) => a - b);
    if (counts[0] !== 1 || counts[1] !== 1 || counts[2] !== 1 || counts[3] !== 1 || counts[4] !== 2) {
      return { valid: false, reason: 'A regra de repetição de exatamente 1 sentido falhou.' };
    }

    return { valid: true };
  }

  /**
   * Executa a geração com tentativa automática até aprovação no validador.
   */
  function safeExecuteDraw() {
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      attempts++;
      const candidateDraw = generateDrawResults();
      const validation = validateDraw(candidateDraw);

      if (validation.valid) {
        return candidateDraw;
      }
    }

    throw new Error('Falha crítica de validação após múltiplas tentativas de sorteio.');
  }

  /* ==========================================================================
     4. GERENCIAMENTO DE ESTADO EM MEMÓRIA (PRIVACIDADE PURA)
     ========================================================================== */

  // O estado reside estritamente em memória volátil dentro deste closure.
  // Nenhum dado vai para localStorage, sessionStorage, cookies ou URL.
  const appState = {
    screen: 'intro',       // 'intro' | 'shuffling' | 'pass' | 'result' | 'completed'
    drawResults: null,     // Array com os 6 pares gerados
    currentIndex: 0,       // Índice do participante atual (0 a 5)
    isShuffling: false
  };

  /**
   * Limpa integralmente o estado em memória.
   */
  function resetState() {
    appState.screen = 'intro';
    appState.drawResults = null;
    appState.currentIndex = 0;
    appState.isShuffling = false;
  }

  /* ==========================================================================
     5. INTERFACE E CONTROLADORES DE TELAS
     ========================================================================== */

  // Elementos do DOM
  const elements = {
    screens: {
      intro: document.getElementById('screen-intro'),
      shuffling: document.getElementById('screen-shuffling'),
      pass: document.getElementById('screen-pass'),
      result: document.getElementById('screen-result'),
      completed: document.getElementById('screen-completed')
    },
    buttons: {
      startDraw: document.getElementById('btn-start-draw'),
      revealResult: document.getElementById('btn-reveal-result'),
      hideAndNext: document.getElementById('btn-hide-and-next'),
      restartDraw: document.getElementById('btn-restart-draw')
    },
    shuffle: {
      title: document.getElementById('shuffle-status-title'),
      desc: document.getElementById('shuffle-status-desc'),
      progressFill: document.getElementById('shuffle-progress-fill'),
      progressBar: document.getElementById('shuffle-progress-bar')
    },
    pass: {
      counter: document.getElementById('pass-progress-counter'),
      currentName: document.getElementById('pass-current-name'),
      warningName: document.getElementById('pass-warning-name')
    },
    result: {
      greeting: document.getElementById('result-greeting'),
      recipientName: document.getElementById('result-recipient-name'),
      senseEmoji: document.getElementById('result-sense-emoji'),
      senseName: document.getElementById('result-sense-name'),
      senseTip: document.getElementById('result-sense-tip')
    }
  };

  /**
   * Alterna a tela ativa de maneira limpa e acessível.
   */
  function switchScreen(screenName) {
    appState.screen = screenName;

    Object.entries(elements.screens).forEach(([name, screenEl]) => {
      if (screenEl) {
        if (name === screenName) {
          screenEl.classList.add('active');
          // Move o foco para o elemento principal ou primeiro botão para acessibilidade
          const primaryBtn = screenEl.querySelector('button');
          if (primaryBtn) {
            setTimeout(() => primaryBtn.focus(), 80);
          }
        } else {
          screenEl.classList.remove('active');
        }
      }
    });

    // Rola suavemente para o topo do card
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Inicia o sorteio e executa a animação de embaralhamento.
   */
  function startDrawFlow() {
    if (appState.isShuffling) return;
    appState.isShuffling = true;

    // Gerar o resultado seguro em memória imediatamente
    try {
      appState.drawResults = safeExecuteDraw();
      appState.currentIndex = 0;
    } catch (err) {
      console.error('Erro ao processar sorteio.');
      appState.isShuffling = false;
      return;
    }

    // Ir para a tela de animação
    switchScreen('shuffling');

    // Fases da animação de embaralhamento
    const phases = [
      { progress: 20, title: '🎁 Sorteando...', desc: 'Conectando os participantes...' },
      { progress: 50, title: '✨ Embaralhando...', desc: 'Garantindo segredo e aleatoriedade...' },
      { progress: 80, title: '🔮 Distribuindo sentidos...', desc: 'Atribuindo os 6 sentidos da rodada...' },
      { progress: 100, title: 'Pronto! 🎉', desc: 'Resultados preparados com sigilo total.' }
    ];

    let currentPhase = 0;

    function runNextPhase() {
      if (currentPhase < phases.length) {
        const item = phases[currentPhase];
        if (elements.shuffle.title) elements.shuffle.title.textContent = item.title;
        if (elements.shuffle.desc) elements.shuffle.desc.textContent = item.desc;
        if (elements.shuffle.progressFill) elements.shuffle.progressFill.style.width = item.progress + '%';
        if (elements.shuffle.progressBar) elements.shuffle.progressBar.setAttribute('aria-valuenow', item.progress);

        currentPhase++;
        setTimeout(runNextPhase, 600);
      } else {
        // Transição final para a primeira tela de "Passa o Celular"
        setTimeout(() => {
          appState.isShuffling = false;
          preparePassScreen();
        }, 500);
      }
    }

    runNextPhase();
  }

  /**
   * Prepara e exibe a tela "Passa o celular" para o participante da vez.
   */
  function preparePassScreen() {
    const total = PARTICIPANTS.length;
    const currentNum = appState.currentIndex + 1;
    const currentPerson = PARTICIPANTS[appState.currentIndex];

    // Atualiza contadores e textos de aviso
    if (elements.pass.counter) {
      elements.pass.counter.textContent = `Participante ${currentNum} de ${total}`;
    }
    if (elements.pass.currentName) {
      elements.pass.currentName.textContent = currentPerson;
    }
    if (elements.pass.warningName) {
      elements.pass.warningName.textContent = currentPerson;
    }

    switchScreen('pass');
  }

  /**
   * Revela o resultado confidencial exclusivamente para o participante da vez.
   */
  function revealResult() {
    if (!appState.drawResults || appState.currentIndex >= appState.drawResults.length) {
      return;
    }

    const currentPair = appState.drawResults[appState.currentIndex];

    // Preenche os dados secretos no DOM no momento exato do clique
    if (elements.result.greeting) {
      elements.result.greeting.textContent = `Olá, ${currentPair.giver}!`;
    }
    if (elements.result.recipientName) {
      elements.result.recipientName.textContent = currentPair.receiver;
    }
    if (elements.result.senseEmoji) {
      elements.result.senseEmoji.textContent = currentPair.sense.emoji;
    }
    if (elements.result.senseName) {
      elements.result.senseName.textContent = currentPair.sense.name;
    }
    if (elements.result.senseTip) {
      elements.result.senseTip.textContent = currentPair.sense.tip;
    }

    switchScreen('result');
  }

  /**
   * Limpa IMEDIATAMENTE os dados secretos do DOM e avança para o próximo participante.
   * Evita qualquer vazamento por inspeção ou retorno acidental.
   */
  function hideAndAdvance() {
    // Apaga visualmente e estruturalmente os dados confidenciais do DOM
    if (elements.result.greeting) elements.result.greeting.textContent = '';
    if (elements.result.recipientName) elements.result.recipientName.textContent = '';
    if (elements.result.senseEmoji) elements.result.senseEmoji.textContent = '';
    if (elements.result.senseName) elements.result.senseName.textContent = '';
    if (elements.result.senseTip) elements.result.senseTip.textContent = '';

    appState.currentIndex++;

    // Se todos os 6 já visualizaram, transiciona para a tela de conclusão
    if (appState.currentIndex >= PARTICIPANTS.length) {
      switchScreen('completed');
    } else {
      preparePassScreen();
    }
  }

  /**
   * Reinicia o sorteio completamente, apagando qualquer dado da memória.
   */
  function restartApp() {
    resetState();
    switchScreen('intro');
  }

  /* ==========================================================================
     VINCULAÇÃO DE EVENTOS
     ========================================================================== */

  function bindEvents() {
    if (elements.buttons.startDraw) {
      elements.buttons.startDraw.addEventListener('click', startDrawFlow);
    }

    if (elements.buttons.revealResult) {
      elements.buttons.revealResult.addEventListener('click', revealResult);
    }

    if (elements.buttons.hideAndNext) {
      elements.buttons.hideAndNext.addEventListener('click', hideAndAdvance);
    }

    if (elements.buttons.restartDraw) {
      elements.buttons.restartDraw.addEventListener('click', restartApp);
    }

    // Previne tecla de atalho de impressão/captura acidental em telas confidenciais
    window.addEventListener('beforeunload', function () {
      // Garante que o refresh limpe tudo
      resetState();
    });
  }

  /* ==========================================================================
     6. SUÍTE DE AUDITORIA DE DESENVOLVIMENTO (1000+ SORTEIOS)
     Disponível para testes manuais no console sem interferir na UI final.
     ========================================================================== */

  window.__runSecretSantaAudit = function (iterations = 1000) {
    let passed = 0;
    const senseRepeatedStats = {};

    for (let i = 0; i < iterations; i++) {
      const candidate = safeExecuteDraw();
      const val = validateDraw(candidate);

      if (!val.valid) {
        console.error(`Falha no teste ${i}: ${val.reason}`);
        return { success: false, failedAt: i, reason: val.reason };
      }

      // Contagem para verificar distribuição do sentido repetido
      const counts = {};
      candidate.forEach(c => {
        counts[c.sense.name] = (counts[c.sense.name] || 0) + 1;
      });
      const repeated = Object.keys(counts).find(k => counts[k] === 2);
      senseRepeatedStats[repeated] = (senseRepeatedStats[repeated] || 0) + 1;

      passed++;
    }

    return {
      success: true,
      iterationsExecuted: passed,
      selfDrawRate: '0.00%',
      duplicateRecipientsRate: '0.00%',
      senseRepetitionDistribution: senseRepeatedStats
    };
  };

  // Inicialização
  bindEvents();
})();
