/**
 * test-draw.js
 * Script de teste automatizado para validar o algoritmo de sorteio
 * Executa 10.000 iterações e valida todas as regras rigorosamente.
 */

const PARTICIPANTS = [
  'Samuel',
  'Kaillane',
  'Franciele',
  'Lauro',
  'Jamily',
  'Salete'
];

const BASE_SENSES = [
  { id: 'visao', name: 'Visão', emoji: '👁️', tip: 'Livros, quadros, óculos de sol, luzes, itens visuais' },
  { id: 'audicao', name: 'Audição', emoji: '👂', tip: 'Fones, playlists, instrumentos, caixas de som, discos' },
  { id: 'olfato', name: 'Olfato', emoji: '👃', tip: 'Perfumes, velas aromáticas, difusores, sabonetes' },
  { id: 'paladar', name: 'Paladar', emoji: '👅', tip: 'Chocolates, vinhos, café especial, guloseimas' },
  { id: 'tato', name: 'Tato', emoji: '✋', tip: 'Mantas, hidratantes, almofadas, tecidos confortáveis' }
];

function secureRandomInt(maxExclusive) {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const range = 0x100000000;
    const limit = range - (range % maxExclusive);
    const buffer = new Uint32Array(1);
    let value;
    do {
      crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generateDerangement(items) {
  const n = items.length;
  let attempts = 0;
  const maxAttempts = 1000;

  while (attempts < maxAttempts) {
    attempts++;
    const perm = shuffle(items);
    let isDerangement = true;
    for (let i = 0; i < n; i++) {
      if (perm[i] === items[i]) {
        isDerangement = false;
        break;
      }
    }
    if (isDerangement) {
      return perm;
    }
  }
  throw new Error('Falha ao gerar permutação caótica após ' + maxAttempts + ' tentativas');
}

function generateSensesPool() {
  // 5 sentidos base + 1 sorteado para duplicar = 6 sentidos
  const repeatedIndex = secureRandomInt(BASE_SENSES.length);
  const repeatedSense = BASE_SENSES[repeatedIndex];

  const pool = [...BASE_SENSES, { ...repeatedSense, isRepeated: true }];
  return shuffle(pool);
}

function performDraw() {
  const receivers = generateDerangement(PARTICIPANTS);
  const senses = generateSensesPool();

  const pairs = PARTICIPANTS.map((giver, idx) => ({
    giver,
    receiver: receivers[idx],
    sense: senses[idx]
  }));

  return pairs;
}

function validateDraw(draw) {
  if (!Array.isArray(draw) || draw.length !== 6) {
    return { valid: false, reason: 'O sorteio não contém exatamente 6 pares.' };
  }

  const givers = new Set();
  const receivers = new Set();
  const sensesCount = {};

  for (const item of draw) {
    // 1. Ninguém pode tirar a si mesmo
    if (item.giver === item.receiver) {
      return { valid: false, reason: `Auto-sorteio detectado: ${item.giver} tirou a si mesmo!` };
    }

    // 2. Participante doador único
    if (givers.has(item.giver)) {
      return { valid: false, reason: `Doador duplicado: ${item.giver}` };
    }
    givers.add(item.giver);

    // 3. Destinatário único
    if (receivers.has(item.receiver)) {
      return { valid: false, reason: `Destinatário duplicado: ${item.receiver}` };
    }
    receivers.add(item.receiver);

    // 4. Sentido presente e válido
    if (!item.sense || !item.sense.name) {
      return { valid: false, reason: `Sentido inválido para ${item.giver}` };
    }
    sensesCount[item.sense.id] = (sensesCount[item.sense.id] || 0) + 1;
  }

  // 5. Todos os 6 participantes originais devem estar presentes como givers e receivers
  for (const p of PARTICIPANTS) {
    if (!givers.has(p)) return { valid: false, reason: `Participante ausente como doador: ${p}` };
    if (!receivers.has(p)) return { valid: false, reason: `Participante ausente como destinatário: ${p}` };
  }

  // 6. Verificar distribuição dos sentidos: 5 sentidos base devem estar presentes, sendo 1 repetido exatamente 2 vezes
  const uniqueSenses = Object.keys(sensesCount);
  if (uniqueSenses.length !== 5) {
    return { valid: false, reason: `Esperados 5 sentidos únicos no pool de 6, encontrados ${uniqueSenses.length}` };
  }
  const counts = Object.values(sensesCount).sort();
  // Deve ser [1, 1, 1, 1, 2]
  if (JSON.stringify(counts) !== JSON.stringify([1, 1, 1, 1, 2])) {
    return { valid: false, reason: `Distribuição de sentidos incorreta: ${JSON.stringify(counts)}` };
  }

  return { valid: true };
}

// Executar 10.000 iterações de teste
console.log('Iniciando teste de 10.000 sorteios simulados...');
const ITERATIONS = 10000;
let validCount = 0;
const senseRepetitionStats = {};

for (let i = 0; i < ITERATIONS; i++) {
  const result = performDraw();
  const validation = validateDraw(result);
  if (!validation.valid) {
    console.error(`Falha na iteração ${i}: ${validation.reason}`);
    process.exit(1);
  }
  validCount++;

  // Estatística do sentido repetido para verificar uniformidade
  const counts = {};
  result.forEach(r => { counts[r.sense.name] = (counts[r.sense.name] || 0) + 1; });
  const repeated = Object.keys(counts).find(k => counts[k] === 2);
  senseRepetitionStats[repeated] = (senseRepetitionStats[repeated] || 0) + 1;
}

console.log(`✅ Sucesso total: ${validCount}/${ITERATIONS} sorteios válidos!`);
console.log('Zero auto-sorteios. Zero destinatários duplicados. Distribuição de sentidos perfeita.');
console.log('Estatísticas de repetição dos sentidos (uniformidade esperada ~20% cada):');
for (const [sense, count] of Object.entries(senseRepetitionStats)) {
  console.log(` - ${sense}: ${count} vezes (${((count / ITERATIONS) * 100).toFixed(1)}%)`);
}
