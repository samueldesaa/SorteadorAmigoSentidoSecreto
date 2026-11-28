/**
 * ============================================================================
 * AMIGO SECRETO DOS 6 SENTIDOS
 * Arquitetura Vanilla JS modular, com execução 100% em memória local.
 *
 * Suporta dois modos:
 * 1. 🎉 Sorteio Presencial ("Passa o celular" tradicional)
 * 2. 📱 Enviar pelo WhatsApp (Links individuais com criptografia AES-GCM + PBKDF2)
 *
 * Módulos internos:
 * 1. Constantes e Configurações
 * 2. Criptografia e Lógica do Sorteio (Permutação Caótica / Derangement)
 * 3. Validador Rigoroso
 * 4. Criptografia de Links Individuais (Web Crypto API / crypto.subtle)
 * 5. Gerenciamento de Estado em Memória (Sem persistência no storage)
 * 6. Interface e Controladores de Telas
 * 7. Suíte de Auditoria para Desenvolvimento
 * ============================================================================
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. CONSTANTES E CONFIGURAÇÕES
     ========================================================================== */

  // Ordem sequencial fixa de participantes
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
    return Math.floor(Math.random() * maxExclusive);
  }

  /**
   * Gera um código pessoal de 4 dígitos não previsível (1000 a 9999).
   */
  function generatePersonalCode() {
    return String(1000 + secureRandomInt(9000));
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
   * Gera o pool de 6 sentidos: 5 sentidos base + 1 sorteado para duplicar.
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

  function validateDraw(draw) {
    if (!Array.isArray(draw) || draw.length !== PARTICIPANTS.length) {
      return { valid: false, reason: 'Quantidade de pares incompatível com o número de participantes.' };
    }

    const giversSet = new Set();
    const receiversSet = new Set();
    const sensesCount = {};

    for (let i = 0; i < draw.length; i++) {
      const pair = draw[i];

      if (pair.giver === pair.receiver) {
        return { valid: false, reason: 'Auto-sorteio detectado para o participante: ' + pair.giver };
      }

      if (giversSet.has(pair.giver)) {
        return { valid: false, reason: 'Doador duplicado no resultado: ' + pair.giver };
      }
      giversSet.add(pair.giver);

      if (receiversSet.has(pair.receiver)) {
        return { valid: false, reason: 'Destinatário duplicado no resultado: ' + pair.receiver };
      }
      receiversSet.add(pair.receiver);

      if (!pair.sense || !pair.sense.id || !pair.sense.name) {
        return { valid: false, reason: 'Sentido inválido atribuído ao participante: ' + pair.giver };
      }
      sensesCount[pair.sense.id] = (sensesCount[pair.sense.id] || 0) + 1;
    }

    for (const person of PARTICIPANTS) {
      if (!giversSet.has(person)) {
        return { valid: false, reason: 'Participante ausente como doador: ' + person };
      }
      if (!receiversSet.has(person)) {
        return { valid: false, reason: 'Participante ausente como destinatário: ' + person };
      }
    }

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
     4. CRIPTOGRAFIA DE LINKS PRIVADOS (AES-GCM + PBKDF2)
     ========================================================================== */

  function bufferToBase64Url(buf) {
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function base64UrlToBuffer(str) {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function textToBase64Url(text) {
    const enc = new TextEncoder();
    return bufferToBase64Url(enc.encode(text));
  }

  function base64UrlToText(str) {
    const dec = new TextDecoder();
    return dec.decode(base64UrlToBuffer(str));
  }

  async function deriveEncryptionKey(code, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(code),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Criptografa o resultado do participante usando o código pessoal de 4 dígitos.
   */
  async function encryptResult(payload, code) {
    const enc = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveEncryptionKey(code, salt);

    const ciphertext = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      enc.encode(JSON.stringify(payload))
    );

    const bundle = {
      v: 1,
      g: payload.giver,
      s: bufferToBase64Url(salt),
      i: bufferToBase64Url(iv),
      c: bufferToBase64Url(ciphertext)
    };

    return textToBase64Url(JSON.stringify(bundle));
  }

  /**
   * Decriptografa o token do link com o código pessoal fornecido.
   * Lança erro caso o código seja inválido ou o token esteja corrompido.
   */
  async function decryptResult(token, code) {
    const bundleJson = base64UrlToText(token);
    const bundle = JSON.parse(bundleJson);

    const salt = new Uint8Array(base64UrlToBuffer(bundle.s));
    const iv = new Uint8Array(base64UrlToBuffer(bundle.i));
    const ciphertext = base64UrlToBuffer(bundle.c);

    const key = await deriveEncryptionKey(code, salt);

    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    const dec = new TextDecoder();
    return JSON.parse(dec.decode(decrypted));
  }

  /* ==========================================================================
     5. GERENCIAMENTO DE ESTADO EM MEMÓRIA
     ========================================================================== */

  const appState = {
    mode: 'presencial',        // 'presencial' | 'whatsapp' | 'unlock'
    screen: 'intro',
    drawResults: null,         // Array dos 6 pares gerados
    currentIndex: 0,           // Índice para o modo presencial (0 a 5)
    whatsappItems: {},         // Mapa por participante: { code, token, link }
    activeUnlockToken: null,   // Token para modo desbloqueio via URL
    isShuffling: false
  };

  function resetState() {
    appState.mode = 'presencial';
    appState.screen = 'intro';
    appState.drawResults = null;
    appState.currentIndex = 0;
    appState.whatsappItems = {};
    appState.activeUnlockToken = null;
    appState.isShuffling = false;
  }

  /* ==========================================================================
     6. INTERFACE E CONTROLADORES DE TELAS
     ========================================================================== */

  const elements = {
    screens: {
      intro: document.getElementById('screen-intro'),
      shuffling: document.getElementById('screen-shuffling'),
      pass: document.getElementById('screen-pass'),
      result: document.getElementById('screen-result'),
      completed: document.getElementById('screen-completed'),
      whatsappHub: document.getElementById('screen-whatsapp-hub'),
      unlock: document.getElementById('screen-unlock'),
      lockedComplete: document.getElementById('screen-locked-complete')
    },
    buttons: {
      modePresencial: document.getElementById('btn-mode-presencial'),
      modeWhatsapp: document.getElementById('btn-mode-whatsapp'),
      revealResult: document.getElementById('btn-reveal-result'),
      hideAndNext: document.getElementById('btn-hide-and-next'),
      restartDraw: document.getElementById('btn-restart-draw'),
      whatsappRestart: document.getElementById('btn-whatsapp-restart'),
      unlockSubmit: document.getElementById('btn-unlock-submit')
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
      senseTip: document.getElementById('result-sense-tip'),
      hideBtnText: document.getElementById('hide-btn-text')
    },
    whatsappHub: {
      itemsList: document.getElementById('whatsapp-items-list')
    },
    unlock: {
      giverName: document.getElementById('unlock-giver-name'),
      codeInput: document.getElementById('unlock-code-input'),
      errorBox: document.getElementById('unlock-error'),
      errorText: document.getElementById('unlock-error-text')
    },
    headerBadgeText: document.getElementById('header-badge-text'),
    toast: document.getElementById('toast')
  };

  /**
   * Exibe notificação temporária toast.
   */
  let toastTimeout = null;
  function showToast(message) {
    if (!elements.toast) return;
    elements.toast.textContent = message;
    elements.toast.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      elements.toast.classList.remove('show');
    }, 2800);
  }

  /**
   * Copia texto para a área de transferência com fallback.
   */
  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(successMsg);
      }).catch(() => {
        fallbackCopyText(text, successMsg);
      });
    } else {
      fallbackCopyText(text, successMsg);
    }
  }

  function fallbackCopyText(text, successMsg) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (err) {
      showToast('Não foi possível copiar automaticamente.');
    }
    document.body.removeChild(textArea);
  }

  /**
   * Abre o WhatsApp com texto pronto.
   */
  function openWhatsApp(message) {
    const url = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(message);
    window.open(url, '_blank');
  }

  /**
   * Alterna a tela ativa de maneira limpa e acessível.
   */
  function switchScreen(screenName) {
    appState.screen = screenName;

    Object.entries(elements.screens).forEach(([name, screenEl]) => {
      if (screenEl) {
        if (name === screenName) {
          screenEl.classList.add('active');
          const primaryBtn = screenEl.querySelector('button, input');
          if (primaryBtn) {
            setTimeout(() => primaryBtn.focus(), 80);
          }
        } else {
          screenEl.classList.remove('active');
        }
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Inicia o fluxo de sorteio para o modo selecionado.
   */
  function startDrawFlow(selectedMode) {
    if (appState.isShuffling) return;
    appState.isShuffling = true;
    appState.mode = selectedMode;

    try {
      appState.drawResults = safeExecuteDraw();
      appState.currentIndex = 0;
      appState.whatsappItems = {};
    } catch (err) {
      console.error('Erro ao processar sorteio.');
      appState.isShuffling = false;
      return;
    }

    switchScreen('shuffling');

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
        setTimeout(() => {
          appState.isShuffling = false;
          if (appState.mode === 'whatsapp') {
            prepareWhatsAppHub();
          } else {
            preparePassScreen();
          }
        }, 500);
      }
    }

    runNextPhase();
  }

  /* ==========================================================================
     MODO 1: PRESENCIAL ("PASSA O CELULAR")
     ========================================================================== */

  function preparePassScreen() {
    const total = PARTICIPANTS.length;
    const currentNum = appState.currentIndex + 1;
    const currentPerson = PARTICIPANTS[appState.currentIndex];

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

  function revealPresencialResult() {
    if (!appState.drawResults || appState.currentIndex >= appState.drawResults.length) {
      return;
    }

    const currentPair = appState.drawResults[appState.currentIndex];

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
    if (elements.result.hideBtnText) {
      elements.result.hideBtnText.textContent = 'Ocultar e Passar para o Próximo';
    }

    switchScreen('result');
  }

  function hideAndAdvance() {
    // Apaga visualmente e estruturalmente os dados confidenciais do DOM
    if (elements.result.greeting) elements.result.greeting.textContent = '';
    if (elements.result.recipientName) elements.result.recipientName.textContent = '';
    if (elements.result.senseEmoji) elements.result.senseEmoji.textContent = '';
    if (elements.result.senseName) elements.result.senseName.textContent = '';
    if (elements.result.senseTip) elements.result.senseTip.textContent = '';

    // Se estiver no modo de desbloqueio via link do WhatsApp
    if (appState.mode === 'unlock') {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      } else {
        window.location.hash = '';
      }
      appState.activeUnlockToken = null;
      switchScreen('lockedComplete');
      return;
    }

    // Modo presencial: avança para o próximo participante
    appState.currentIndex++;

    if (appState.currentIndex >= PARTICIPANTS.length) {
      switchScreen('completed');
    } else {
      preparePassScreen();
    }
  }

  /* ==========================================================================
     MODO 2: ENVIAR PELO WHATSAPP (ORGANIZADOR)
     ========================================================================== */

  function prepareWhatsAppHub() {
    renderWhatsAppHub();
    switchScreen('whatsappHub');
  }

  /**
   * Gera a mensagem personalizada de WhatsApp para um participante.
   * Não revela quem ele tirou.
   */
  function buildWhatsAppMessage(giverName, link, code) {
    return [
      '🎁 Seu Amigo Secreto está pronto!',
      '',
      `Oi, ${giverName}! 🤫`,
      '',
      'Seu resultado está protegido neste link:',
      link,
      '',
      '🔐 Seu código pessoal:',
      code,
      '',
      'Não compartilhe o código com ninguém! 🎁'
    ].join('\n');
  }

  /**
   * Gera o pacote criptografado (token + link + código) para um participante específico.
   * Feito sob demanda para respeitar o isolamento.
   */
  async function generateParticipantPackage(giverName) {
    const pair = appState.drawResults.find(p => p.giver === giverName);
    if (!pair) return null;

    const code = generatePersonalCode();
    const payload = {
      giver: pair.giver,
      receiver: pair.receiver,
      sense: pair.sense,
      ts: Date.now()
    };

    const token = await encryptResult(payload, code);
    const originAndPath = window.location.origin + window.location.pathname;
    const link = `${originAndPath}#token=${token}`;

    appState.whatsappItems[giverName] = {
      code,
      token,
      link,
      message: buildWhatsAppMessage(giverName, link, code)
    };

    return appState.whatsappItems[giverName];
  }

  /**
   * Renderiza a lista de 6 participantes no painel do organizador.
   * Não exibe os pares secretos (privacidade do organizador).
   */
  function renderWhatsAppHub() {
    const container = elements.whatsappHub.itemsList;
    if (!container) return;
    container.innerHTML = '';

    PARTICIPANTS.forEach(name => {
      const itemData = appState.whatsappItems[name];
      const isGenerated = Boolean(itemData);

      const card = document.createElement('div');
      card.className = `wa-participant-card ${isGenerated ? 'generated' : ''}`;

      if (!isGenerated) {
        card.innerHTML = `
          <div class="wa-card-header">
            <span class="wa-person-name">${name}</span>
            <span class="wa-status-badge">Pendente</span>
          </div>
          <button type="button" class="btn btn-secondary btn-block btn-sm btn-generate-link" data-person="${name}">
            <span>🔐 Gerar Link e Código</span>
          </button>
        `;
      } else {
        card.innerHTML = `
          <div class="wa-card-header">
            <span class="wa-person-name">${name}</span>
            <span class="wa-status-badge ready">✓ Link Gerado</span>
          </div>
          <div class="wa-generated-box">
            <div class="wa-code-display">
              <span class="wa-code-label">Código Pessoal:</span>
              <strong class="wa-code-value">${itemData.code}</strong>
            </div>
            <div class="wa-actions-stack">
              <button type="button" class="btn btn-whatsapp btn-block btn-sm btn-send-wa" data-person="${name}">
                <span>💬 Enviar pelo WhatsApp</span>
              </button>
              <div class="wa-action-row">
                <button type="button" class="btn btn-secondary btn-sm btn-copy-msg" data-person="${name}">
                  <span>📋 Copiar Msg</span>
                </button>
                <button type="button" class="btn btn-secondary btn-sm btn-copy-link" data-person="${name}">
                  <span>🔗 Copiar Link</span>
                </button>
              </div>
            </div>
          </div>
        `;
      }

      container.appendChild(card);
    });

    // Vincula eventos dinâmicos nos botões
    container.querySelectorAll('.btn-generate-link').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const person = e.currentTarget.getAttribute('data-person');
        btn.disabled = true;
        btn.textContent = 'Gerando...';
        await generateParticipantPackage(person);
        renderWhatsAppHub();
      });
    });

    container.querySelectorAll('.btn-send-wa').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const person = e.currentTarget.getAttribute('data-person');
        const data = appState.whatsappItems[person];
        if (data) {
          openWhatsApp(data.message);
        }
      });
    });

    container.querySelectorAll('.btn-copy-msg').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const person = e.currentTarget.getAttribute('data-person');
        const data = appState.whatsappItems[person];
        if (data) {
          copyToClipboard(data.message, `Mensagem de ${person} copiada!`);
        }
      });
    });

    container.querySelectorAll('.btn-copy-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const person = e.currentTarget.getAttribute('data-person');
        const data = appState.whatsappItems[person];
        if (data) {
          copyToClipboard(data.link, `Link de ${person} copiado!`);
        }
      });
    });
  }

  /* ==========================================================================
     MODO 3: DESBLOQUEIO DE LINK PRIVADO (QUEM RECEBE PELO WHATSAPP)
     ========================================================================== */

  /**
   * Verifica se a página foi aberta com um fragmento `#token=...` no link.
   */
  function checkUrlHashForUnlock() {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#token=')) {
      const token = hash.slice(7);
      if (token) {
        try {
          const bundleJson = base64UrlToText(token);
          const bundle = JSON.parse(bundleJson);
          if (bundle && bundle.g) {
            appState.mode = 'unlock';
            appState.activeUnlockToken = token;

            if (elements.unlock.giverName) {
              elements.unlock.giverName.textContent = bundle.g;
            }
            if (elements.unlock.codeInput) {
              elements.unlock.codeInput.value = '';
            }
            hideUnlockError();

            switchScreen('unlock');
            return true;
          }
        } catch (err) {
          console.error('Link privado inválido ou corrompido.');
        }
      }
    }
    return false;
  }

  function showUnlockError(msg) {
    if (elements.unlock.errorBox && elements.unlock.errorText) {
      elements.unlock.errorText.textContent = msg;
      elements.unlock.errorBox.style.display = 'flex';
    }
  }

  function hideUnlockError() {
    if (elements.unlock.errorBox) {
      elements.unlock.errorBox.style.display = 'none';
    }
  }

  /**
   * Tenta decriptografar o resultado com o código digitado pelo participante.
   */
  async function handleUnlockSubmit() {
    const input = elements.unlock.codeInput;
    const code = input ? input.value.trim() : '';

    if (!code || code.length !== 4) {
      showUnlockError('Digite seu código pessoal de 4 dígitos.');
      if (input) input.focus();
      return;
    }

    hideUnlockError();
    const btn = elements.buttons.unlockSubmit;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>Verificando...</span>';
    }

    try {
      const payload = await decryptResult(appState.activeUnlockToken, code);

      // Sucesso na decriptografia!
      if (elements.result.greeting) {
        elements.result.greeting.textContent = `Olá, ${payload.giver}!`;
      }
      if (elements.result.recipientName) {
        elements.result.recipientName.textContent = payload.receiver;
      }
      if (elements.result.senseEmoji) {
        elements.result.senseEmoji.textContent = payload.sense.emoji;
      }
      if (elements.result.senseName) {
        elements.result.senseName.textContent = payload.sense.name;
      }
      if (elements.result.senseTip) {
        elements.result.senseTip.textContent = payload.sense.tip;
      }
      if (elements.result.hideBtnText) {
        elements.result.hideBtnText.textContent = 'Ocultar Resultado';
      }

      switchScreen('result');
    } catch (err) {
      showUnlockError('Código incorreto. Confira os 4 dígitos enviados no WhatsApp.');
      if (input) {
        input.select();
        input.focus();
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>Revelar Meu Resultado</span><span class="btn-icon" aria-hidden="true">👀</span>';
      }
    }
  }

  /**
   * Reinicia o sorteio completamente.
   */
  function restartApp() {
    resetState();
    switchScreen('intro');
  }

  /* ==========================================================================
     VINCULAÇÃO DE EVENTOS
     ========================================================================== */

  function bindEvents() {
    if (elements.buttons.modePresencial) {
      elements.buttons.modePresencial.addEventListener('click', () => startDrawFlow('presencial'));
    }

    if (elements.buttons.modeWhatsapp) {
      elements.buttons.modeWhatsapp.addEventListener('click', () => startDrawFlow('whatsapp'));
    }

    if (elements.buttons.revealResult) {
      elements.buttons.revealResult.addEventListener('click', revealPresencialResult);
    }

    if (elements.buttons.hideAndNext) {
      elements.buttons.hideAndNext.addEventListener('click', hideAndAdvance);
    }

    if (elements.buttons.restartDraw) {
      elements.buttons.restartDraw.addEventListener('click', restartApp);
    }

    if (elements.buttons.whatsappRestart) {
      elements.buttons.whatsappRestart.addEventListener('click', restartApp);
    }

    if (elements.buttons.unlockSubmit) {
      elements.buttons.unlockSubmit.addEventListener('click', handleUnlockSubmit);
    }

    if (elements.unlock.codeInput) {
      elements.unlock.codeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleUnlockSubmit();
        }
      });
      // Permite apenas números
      elements.unlock.codeInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
      });
    }

    // Monitora mudanças no hash da URL (caso o usuário navegue ou cole o link)
    window.addEventListener('hashchange', () => {
      checkUrlHashForUnlock();
    });

    window.addEventListener('beforeunload', () => {
      resetState();
    });
  }

  /* ==========================================================================
     7. SUÍTE DE AUDITORIA DE DESENVOLVIMENTO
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

  /**
   * Testa a criptografia AES-GCM + PBKDF2 em tempo de execução no browser.
   */
  window.__runCryptoAudit = async function () {
    const testPayload = {
      giver: 'Samuel',
      receiver: 'Jamily',
      sense: { id: 'olfato', name: 'Olfato', emoji: '👃', tip: 'Velas aromáticas' }
    };
    const testCode = '7394';
    const wrongCode = '0000';

    try {
      const token = await encryptResult(testPayload, testCode);
      const decrypted = await decryptResult(token, testCode);

      if (decrypted.receiver !== 'Jamily' || decrypted.sense.name !== 'Olfato') {
        throw new Error('Conteúdo decriptografado não bate com original.');
      }

      let wrongRejected = false;
      try {
        await decryptResult(token, wrongCode);
      } catch (e) {
        wrongRejected = true;
      }

      if (!wrongRejected) {
        throw new Error('Código incorreto não foi rejeitado!');
      }

      return {
        success: true,
        message: 'Criptografia AES-GCM + PBKDF2 validada com sucesso! Código correto aceito e incorreto rejeitado.'
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Inicialização
  bindEvents();
  checkUrlHashForUnlock();
})();
