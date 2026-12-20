# Google Play — publicação SETAD

**Atualizado em 12/12/2026** · Pacote **`org.setad.seminario`** · Nome **SETAD** · D-U-N-S **confirmado** (organização).

Este arquivo é o **guia único**: o que já está pronto no projeto/servidor e **o que falta clicar** na Play Console (e 2–3 passos locais antes do upload final).

---

## Já pronto (sistema + materiais)

### Produção (`setad.org.br`)

| Item | Estado |
|------|--------|
| API | `GET https://setad.org.br/api/health` → `ok: true` |
| Política de privacidade | https://setad.org.br/privacidade.html |
| Exclusão de conta (aluno) | https://setad.org.br/exclusao-conta-aluno.html |
| Conta de revisão (API) | `server/conta-revisao-lojas.js` — sincroniza no restart |
| Site / badge institucional | Hero com **SETAD** (não SETADE) |

### App Android (Capacitor)

| Item | Onde / nota |
|------|-------------|
| `appId` | `org.setad.seminario` (`capacitor.config.json`) |
| API no APK | `js/app-config.js` → `https://setad.org.br/api` |
| SDK | `compileSdk` / `targetSdk` **36** |
| Versão 1º envio | `versionCode 1`, `versionName "1.0"` |
| Permissões | Só **INTERNET** |
| Assinatura Gradle | `android/app/signing-release.gradle` + hook em `build.gradle` |
| **Keystore no PC** | `android/keystore.properties` **preenchido** (local, não vai no Git) |
| **AAB local** | `android/app/build/outputs/bundle/release/app-release.aab` (gerado em **09/12/2026**) |

### Pasta `docs/play-console/` (colar / upload na loja)

| Material | Caminho |
|----------|---------|
| Tradução **pt-BR** (JSON + MD) | [`tradução para a play console/`](./tradução%20para%20a%20play%20console/) |
| Ficha resumida | [FICHA-LOJA-PT.md](./FICHA-LOJA-PT.md) |
| Data safety (rascunho) | [DATA-SAFETY.md](./DATA-SAFETY.md) |
| Notas revisor (login) | [NOTAS-REVISAO.md](./NOTAS-REVISAO.md) · [CONTA-REVISAO-LOJAS.md](./CONTA-REVISAO-LOJAS.md) |
| Feature graphic 1024×500 | `graficos/feature-graphic-1024x500.png` |
| Ícone loja 512 | `graficos/icone-loja-512.png` (ou `icone-loja-512-sem-fundo.png`) |
| Telefone (7× 9:16) | `graficos/screenshots/` (`01` … `07`) |
| Tablet 7" | `graficos/tablet 7 polegadas/` (8 PNG) |
| Tablet 10" | `graficos/tablet 10 polegadas/` (8 PNG) |
| Computadores / Chromebook | `graficos/computadores/` (8 PNG) |
| Android XR | `graficos/android xr/` (8 PNG, ≤15 MB) |
| Dispositivos dobráveis | `graficos/dispositivos dobraveis/` (8 PNG, mín. 3 obrigatórias) |

Regenerar capturas: [SCREENSHOTS.md](./SCREENSHOTS.md) (`npm run play:screenshots`, `play:screenshots-tablet-7`, etc.).

---

## Antes do upload final (PC — 3 passos)

Faça **uma vez** antes de enviar o AAB que vai para **Teste interno / Produção**:

- [ ] **`npm run cap:sync`** — o `www/` no PC estava **desatualizado** (última sync antiga vs commits recentes). O AAB de 09/12 pode **não** incluir exclusão de conta, conta revisão e textos mais novos até você sincronizar de novo.
- [ ] **Gerar AAB assinado novo** — Android Studio → **Build → Generate Signed App Bundle** (recomendado; Gradle no terminal exige JDK **21**, não JBR 25).
- [ ] **Commit + push** no Git — screenshots, tradução, scripts e gráficos ainda podem estar só locais; confira `git status` e envie ao `origin` (código no remoto já é backup; **keystore não commite**).

**Backup:** cópia segura do `.jks` de upload, alias e senhas no cofre ([CRIAR-KEYSTORE-ANDROID.md](../CRIAR-KEYSTORE-ANDROID.md)).

---

## Checklist único — só o que falta clicar

Use na ordem. Marque na Play Console até o painel do app ficar **sem pendências vermelhas**.

### 1. Conta Google Play

- [ ] Conta desenvolvedor **ativa** (taxa única ~US$ 25), perfil **organização** (SETAD).
- [x] D-U-N-S informado.
- [ ] Verificação de identidade / contato da organização (se a Google ainda pedir).
- [ ] **Criar app** → pacote **`org.setad.seminario`** (irreversível).

### 2. Versão do app (Teste interno primeiro)

- [ ] **Testar e lançar** → **Teste interno** → **Criar nova versão**.
- [ ] **Upload** do `app-release.aab` **novo** (após `cap:sync`) — ou `npm run play:publish` após [configurar a API](./UPLOAD-AAB-AUTOMATICO.md).
- [ ] **Notas da versão** — copiar de [`tradução para a play console`](./tradução%20para%20a%20play%20console/) ou FICHA-LOJA-PT.
- [ ] **Salvar** → **Revisar versão** → **Iniciar lançamento para testadores internos**.
- [ ] Instalar no celular a partir do link de teste → login aluno/professor, painéis, logout.

### 3. Política do app

- [ ] **Política de privacidade** → URL `https://setad.org.br/privacidade.html`
- [ ] **Acesso ao app** → login obrigatório → colar instruções de [NOTAS-REVISAO.md](./NOTAS-REVISAO.md) (inglês ou português, conforme o campo).
- [ ] **Anúncios** → o app **não** exibe anúncios.
- [ ] **Classificação de conteúdo** → questionário **IARC** (educação, sem conteúdo adulto no app).
- [ ] **Público-alvo** → **não** direcionado a crianças; faixa etária que o questionário indicar.
- [ ] **Segurança dos dados** → preencher com [DATA-SAFETY.md](./DATA-SAFETY.md) (incluir URL de **exclusão de conta** do aluno).

### 4. Presença na loja → Ficha principal (Português Brasil)

- [ ] **Gerenciar traduções** → **Português (Brasil)** → textos em [`tradução para a play console`](./tradução%20para%20a%20play%20console/).
- [ ] **Título** SETAD · **Categoria** Educação · **E-mail** recepcao@setad.org.br · **Site** https://setad.org.br
- [ ] **Gráfico de recurso** 1024×500 → `graficos/feature-graphic-1024x500.png`
- [ ] **Ícone** 512×512 → `graficos/icone-loja-512.png`

### 5. Capturas de tela (upload por tipo de dispositivo)

Na Play, abra cada seção e **envie os PNG** da pasta correspondente (mínimos entre parênteses):

- [ ] **Telefone** (mín. 2, enviar 7) → `graficos/screenshots/`
- [ ] **Tablet 7"** (até 8) → `graficos/tablet 7 polegadas/`
- [ ] **Tablet 10"** (até 8) → `graficos/tablet 10 polegadas/`
- [ ] **Chromebook / computadores** (4–8) → `graficos/computadores/`
- [ ] **Android XR** (4–8) → `graficos/android xr/`
- [ ] **Dispositivos dobráveis** (mín. 3, ideal 8) → `graficos/dispositivos dobraveis/` — obrigatórios: `01` (1:1), `02` (4:3 aberta), `03` (10:16 fechada)

### 6. Declarações financeiras na Play

- [ ] **Compras no app (Google Play Billing)** → **não** (pagamentos são no portal web, fora da loja).
- [ ] Demais declarações (COVID, saúde, app governamental) → **não se aplica**.

### 7. Produção

- [ ] Com teste interno OK → **Produção** → nova versão → **mesmo AAB** (ou build final) → **Enviar para revisão**.
- [ ] Aguardar aprovação Google (geralmente alguns dias úteis).

---

## Ordem resumida (uma linha)

`cap:sync` → AAB assinado novo → **Teste interno** (upload + celular) → ficha + screenshots + Data safety + IARC → **Produção** → revisão.

---

## Comandos rápidos (PC)

```powershell
cd "D:\PROJETOS CURSOR\site-projeto-setad"
npm run cap:sync
npm run cap:android          # Android Studio → Signed Bundle
npm run play:screenshots     # só se quiser regerar telefone + dobrável (pacote completo)
```

Scripts por pasta: `npm run play:screenshots-tablet-7`, `play:screenshots-tablet-10`, `play:screenshots-computadores`, `play:screenshots-android-xr`, `play:screenshots-dobraveis`.

---

## Referências

- [CHECKLIST-PLAY-PC.md](../CHECKLIST-PLAY-PC.md) — JDK/SDK neste PC  
- [ANDROID-PLAY-STORE.md](../ANDROID-PLAY-STORE.md) — keystore e AAB  
- [LOJAS-PLAY-APP-STORE.md](../LOJAS-PLAY-APP-STORE.md) — visão Play + App Store  