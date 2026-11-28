# 🎁 Amigo Secreto • Edição dos 6 Sentidos

Uma aplicação web estática, moderna, leve e responsiva, desenvolvida para realizar o sorteio presencial de **Amigo Secreto com 6 participantes**, associando a cada pessoa um amigo secreto e um dos **6 sentidos** para guiar a escolha do presente.

O projeto foi construído sob uma premissa fundamental: **privacidade absoluta**. Ele funciona no modelo **"passa o celular"**, com sorteio gerado 100% no navegador e dados mantidos unicamente na memória volátil da sessão.

---

## 👥 Participantes e Sentidos

### Participantes Fixos
O sorteio conta com os seguintes 6 participantes, que seguem uma ordem sequencial de visualização:
1. **Samuel**
2. **Kaillane**
3. **Franciele**
4. **Lauro**
5. **Jamily**
6. **Salete**

### Os 6 Sentidos da Rodada
Cada participante recebe um sentido secreto que deve inspirar o seu presente:
- 👁️ **Visão**: Quadros, livros, luminárias, óculos de sol, porta-retratos ou itens visuais.
- 👂 **Audição**: Fones de ouvido, playlists personalizadas, instrumentos musicais, caixas de som ou vinis.
- 👃 **Olfato**: Perfumes, aromatizadores de ambiente, velas aromáticas ou sabonetes especiais.
- 👅 **Paladar**: Chocolates artesanais, cafés gourmets, guloseimas, vinhos ou doces refinados.
- ✋ **Tato**: Mantas aconchegantes, cremes hidratantes, almofadas ou roupas confortáveis.
- ✨ **1 Sentido Repetido**: Um dos 5 sentidos acima é sorteado aleatoriamente para se repetir, totalizando exatamente 6 sentidos distribuídos para os 6 participantes.

---

## 🔒 Princípios de Privacidade e Segurança

Para evitar que qualquer participante descubra o amigo secreto alheio ou que curiosos consigam inspecionar os resultados:

- **100% em Memória (Sem Armazenamento)**:
  - ❌ Sem `localStorage`
  - ❌ Sem `sessionStorage`
  - ❌ Sem `cookies`
  - ❌ Sem `IndexedDB`
  - ❌ Sem parâmetros na URL (`?pessoa=...` ou `#...`)
- **Sem Rede / Sem Backend**:
  - ❌ Sem `fetch()`, `XMLHttpRequest` ou chamadas de API
  - ❌ Sem banco de dados (Firebase, Supabase, etc.)
  - ❌ Sem envio de telemetria ou logs confidenciais no `console`
- **Fluxo "Passa o Celular" e Limpeza do DOM**:
  - O site nunca exibe todos os pares de uma vez.
  - Apenas o participante da vez visualiza seu resultado ao clicar em **"Revelar Meu Resultado"**.
  - Ao clicar em **"Ocultar e Passar para o Próximo"**, o resultado é **imediatamente removido do DOM**, impedindo que a próxima pessoa veja o conteúdo anterior mesmo inspecionando o elemento.
- **Efemeridade**: Se a página for recarregada (F5), todo o estado é perdido e um novo sorteio precisará ser feito.

---

## 🎲 Como Funciona o Algoritmo do Sorteio

O algoritmo foi desenvolvido para garantir aleatoriedade criptográfica e cumprimento estrito das regras:

1. **RNG Criptográfico**:
   Utiliza a Web Crypto API (`window.crypto.getRandomValues`) com rejeição de viés de módulo, superando o pseudogerador comum `Math.random()`.

2. **Permutação Caótica (Derangement)**:
   - Garante matematicamente que **ninguém tira a si mesmo** ($P_i \neq i$).
   - Amostragem por rejeição sobre permutações completas de Fisher-Yates, garantindo distribuição uniforme entre todas as 265 permutações caóticas possíveis para $N=6$.
   - Garante que cada pessoa seja destinatária de **exatamente uma pessoa** (sem repetições).

3. **Pool de 6 Sentidos**:
   - Sorteia um dos 5 sentidos clássicos para duplicar.
   - Embaralha o conjunto de 6 sentidos e atribui um sentido a cada participante.

4. **Validador Automático**:
   Antes de apresentar qualquer tela ao usuário, uma função de validação testa rigorosamente:
   - Se há 6 doadores e 6 receptores.
   - Se há zero auto-sorteios.
   - Se todos os participantes estão presentes sem duplicidades.
   - Se os 5 sentidos originais estão contemplados, sendo exatamente 1 repetido.

---

## 💻 Como Executar Localmente

Como o projeto é estático (HTML, CSS e JavaScript puros), não é obrigatório instalar nada.

### Opção 1: Abrir diretamente no navegador
Dê um duplo clique no arquivo `index.html` ou arraste-o para qualquer navegador (Chrome, Safari, Firefox, Edge).

### Opção 2: Servidor local com VS Code / Live Server
1. Abra a pasta do projeto no VS Code.
2. Instale a extensão **Live Server** (caso não tenha).
3. Clique com o botão direito no `index.html` e escolha **Open with Live Server**.

### Opção 3: Servidor rápido via terminal (Python ou Node)
- **Com Python 3**:
  ```bash
  python -m http.server 3000
  ```
  Acesse no navegador: `http://localhost:3000`

- **Com Node.js (npx serve)**:
  ```bash
  npx serve .
  ```

---

## 🚀 Como Publicar no GitHub

1. Inicialize o repositório git na pasta do projeto:
   ```bash
   git init
   git add .
   git commit -m "feat: sorteador de amigo secreto dos 6 sentidos"
   ```

2. Crie um repositório no seu perfil do GitHub (ex: `SorteadorAmigoSentidoSecreto`).

3. Vincule a branch principal e envie os arquivos:
   ```bash
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SorteadorAmigoSentidoSecreto.git
   git push -u origin main
   ```

---

## ▲ Como Publicar Gratuitamente na Vercel

O projeto já inclui um arquivo `vercel.json` com configurações de segurança e clean URLs pronto para a Vercel.

### Método 1: Pela Interface Web da Vercel (Recomendado)
1. Acesse [vercel.com](https://vercel.com) e faça login com sua conta do GitHub.
2. Clique no botão **"Add New..."** → **"Project"**.
3. Selecione o repositório `SorteadorAmigoSentidoSecreto`.
4. Em **Framework Preset**, deixe como **Other** (HTML estático).
5. Clique em **Deploy**.
6. Em segundos seu site estará no ar com um link gratuito HTTPS (ex: `sorteador-amigo-sentido-secreto.vercel.app`), pronto para ser aberto no celular durante a confraternização!

### Método 2: Pelo Vercel CLI no Terminal
1. Se possuir a CLI da Vercel instalada:
   ```bash
   vercel
   ```
2. Para publicar diretamente em produção:
   ```bash
   vercel --prod
   ```

---

## 🧪 Testes e Auditoria do Algoritmo

Durante o desenvolvimento ou a qualquer momento no console de desenvolvimento (`F12`), você pode executar uma suíte de auditoria com 1.000 ou 10.000 sorteios simulados:

```javascript
window.__runSecretSantaAudit(1000);
```

**Resultado esperado:**
- `success: true`
- `selfDrawRate: "0.00%"`
- `duplicateRecipientsRate: "0.00%"`
- Distribuição equilibrada do sentido repetido (~20% para cada sentido).

Também está incluso o arquivo de teste Node.js `test-draw.js`:
```bash
node test-draw.js
```

---

## 🛠️ Tecnologias Utilizadas

- **HTML5 Semântico**: Estruturação acessível com tags ARIA e suporte a leitores de tela.
- **CSS3 Moderno**: Variáveis nativas (Design Tokens), Flexbox, CSS Grid, tipografia fluida e foco Mobile-First.
- **JavaScript Vanilla (ES6+)**: Sem frameworks pesados ou dependências desnecessárias.
- **Web Crypto API**: Geração de números aleatórios com alta entropia (`crypto.getRandomValues`).
- **Vercel**: Hospedagem estática global com HTTPS e CDN de baixa latência.

---

Boas festas e aproveite a diversão do seu **Amigo Sentido Secreto**! 🎄🎁✨
