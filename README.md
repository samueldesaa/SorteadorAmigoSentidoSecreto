# 🎁 Amigo Secreto • Edição dos 6 Sentidos

Uma aplicação web estática, moderna, leve e responsiva, desenvolvida para realizar o sorteio de **Amigo Secreto com 6 participantes**, associando a cada pessoa um amigo secreto e um dos **6 sentidos** para guiar a escolha do presente.

O projeto oferece **dois modos completos de sorteio**, ambos com **privacidade local** e sem necessidade de backend ou banco de dados:

1. **🎉 Modo Presencial ("Passa o Celular")**: Ideal para quando o grupo está reunido presencialmente.
2. **📱 Modo Envio pelo WhatsApp (Links Privados Criptografados)**: Ideal para quando os participantes estão à distância. Gera links individuais protegidos com criptografia AES-GCM e códigos pessoais de 4 dígitos.

---

## 👥 Participantes e Sentidos

### Participantes Fixos
- **Samuel**
- **Kaillane**
- **Franciele**
- **Lauro**
- **Jamily**
- **Salete**

### Os 6 Sentidos da Rodada
Cada participante recebe um sentido secreto que deve inspirar o seu presente:
- 👁️ **Visão**: Quadros, livros, luminárias, óculos de sol, porta-retratos ou itens visuais.
- 👂 **Audição**: Fones de ouvido, playlists personalizadas, instrumentos musicais, caixas de som ou vinis.
- 👃 **Olfato**: Perfumes, aromatizadores de ambiente, velas aromáticas ou sabonetes especiais.
- 👅 **Paladar**: Chocolates artesanais, cafés gourmets, guloseimas, vinhos ou doces refinados.
- ✋ **Tato**: Mantas aconchegantes, cremes hidratantes, almofadas ou roupas confortáveis.
- ✨ **1 Sentido Repetido**: Um dos 5 sentidos acima é sorteado aleatoriamente para se repetir, totalizando exatamente 6 sentidos distribuídos para os 6 participantes.

---

## 🛡️ Modos de Sorteio

### 1. 🎉 Modo Presencial ("Passa o Celular")
- Fluxo sequencial: `Samuel → Kaillane → Franciele → Lauro → Jamily → Salete`.
- Apenas o participante da vez visualiza seu resultado ao clicar em **"Revelar Meu Resultado"**.
- Ao clicar em **"Ocultar e Passar para o Próximo"**, o resultado é **imediatamente apagado do DOM**, impedindo que a próxima pessoa veja o conteúdo anterior mesmo se inspecionar a tela.
- Finaliza quando todos os 6 tiverem visto seus amigos secretos.

### 2. 📱 Modo Envio pelo WhatsApp
- O sorteio é realizado no navegador do organizador.
- O organizador acessa um painel com os 6 participantes, mas **não vê quem cada pessoa tirou** (o sigilo do organizador também é protegido!).
- Para cada participante, clica-se em **"Gerar Link e Código"**.
- O sistema gera:
  - 🔗 **Link Privado Criptografado**: Utiliza o fragmento da URL (`#token=...`), garantindo que os dados cifrados nunca sejam enviados em requisições HTTP para a Vercel ou qualquer servidor.
  - 🔐 **Código Pessoal de 4 Dígitos**: Gerado com `crypto.getRandomValues()` (ex: `7394`).
  - 💬 **Mensagem Pronta para WhatsApp**: Formata a mensagem com link e código (sem revelar o amigo secreto na mensagem).
  - 📋 **Botão Copiar Mensagem** e 🔗 **Copiar Link**.
- Quando o participante abre o link no seu celular:
  1. A página cumprimenta o participante pelo nome (ex: *"Olá, Samuel!"*).
  2. Solicita o código pessoal de 4 dígitos.
  3. Se o código estiver incorreto: a decriptografia AES-GCM falha e nada é revelado.
  4. Se o código estiver correto: revela o amigo secreto e o sentido atribuído.
  5. Botão **"Ocultar Resultado"** apaga imediatamente as informações e limpa a URL.

---

## 🔐 Como Funciona a Criptografia dos Links Privados

1. **Chave Derivada (PBKDF2)**:
   O código de 4 dígitos é combinado com um salt criptográfico aleatório de 16 bytes via `PBKDF2` com **100.000 iterações** de `SHA-256` para derivar uma chave simétrica `AES-GCM` de 256 bits.
2. **Cifragem Autenticada (AES-GCM)**:
   Os dados do resultado (`giver`, `receiver`, `sense`) são cifrados com `AES-GCM` utilizando um IV aleatório de 12 bytes. A autenticação tag de 128 bits garante que qualquer tentativa de decriptografia com código errado seja rejeitada imediatamente pelo navegador.
3. **Fragmento de URL (`#token=...`)**:
   De acordo com os padrões da Web (RFC 3986), o fragmento após `#` reside estritamente no cliente e **nunca é transmitido ao servidor web**. Nem mesmo a Vercel recebe os dados cifrados.

---

## ⚠️ Limitações de Segurança Importantes

Em um sistema estático sem backend e sem banco de dados central:
- **Sem invalidação de leitura única ("burn-after-read")**: O link pode ser aberto novamente se o participante possuir o código.
- **Quem tiver o link E o código simultaneamente poderá visualizar o resultado**. Portanto:
  - O organizador deve enviar cada mensagem exclusivamente no privado do destinatário correspondente.
  - O código pessoal não deve ser postado em grupos públicos.
- O sistema oferece privacidade robusta contra acesso casual e bisbilhoteiros, mas **não faz alegações de segurança absoluta**.

---

## 🔒 Princípios de Privacidade Técnica

- ❌ Sem `localStorage`
- ❌ Sem `sessionStorage`
- ❌ Sem `cookies`
- ❌ Sem `IndexedDB`
- ❌ Sem parâmetros de busca na URL (`?pessoa=...`)
- ❌ Sem `fetch()`, `XMLHttpRequest` ou envio de telemetria
- ❌ Sem vazamento de resultados no console

---

## 💾 Preservação da Versão Anterior

A versão original exclusivamente presencial foi preservada integralmente:
1. **No Git**:
   - Branch `main` no commit `ae6fe00` (versão presencial original).
   - Nova funcionalidade desenvolvida na branch `whatsapp-privado`.
2. **Em Pasta Local de Backup**:
   - `backup-presencial/` (dentro do projeto, protegida via `.gitignore`).
   - `../SorteadorAmigoSentidoSecreto-backup-presencial/` (diretório irmão).

Para alternar de volta para a versão presencial anterior a qualquer momento:
```bash
git checkout main
```

---

## 💻 Como Executar Localmente

### Opção 1: Direto no navegador
Basta abrir o arquivo `index.html` em qualquer navegador moderno.

### Opção 2: Servidor local
- **Python**:
  ```bash
  python -m http.server 3000
  ```
- **Node.js**:
  ```bash
  npx serve .
  ```

---

## 🧪 Testes Automatizados e Auditoria

No console do desenvolvedor (`F12`), você pode executar testes automatizados:

- **Auditoria de 1.000 Sorteios**:
  ```javascript
  window.__runSecretSantaAudit(1000);
  ```
- **Auditoria da Criptografia Web Crypto**:
  ```javascript
  await window.__runCryptoAudit();
  ```

Também é possível executar os testes via terminal:
```bash
node test-draw.js
node test-crypto.js
```

---

## 🚀 Publicação no GitHub e Vercel

```bash
git add .
git commit -m "feat: add private WhatsApp secret santa links"
git push -u origin whatsapp-privado
```

Deploy na Vercel:
```bash
vercel --prod
```

---

Boas festas e aproveite o **Amigo Sentido Secreto**! 🎄🎁✨
