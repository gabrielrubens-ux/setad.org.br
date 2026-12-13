# Checklist Play Store — este PC (Rubens)

**Atualizado em 12/12/2026.** Guia mestre (console + materiais): [play-console/PUBLICACAO-PLAY-PENDENCIAS.md](./play-console/PUBLICACAO-PLAY-PENDENCIAS.md). Build e JDK: [ANDROID-PLAY-STORE.md](./ANDROID-PLAY-STORE.md).

---

## Já OK nesta máquina

| Item | Estado |
|------|--------|
| Node.js | 22.x (projeto exige 18+) |
| Android Studio + JBR | `C:\Program Files\Android\Android Studio\jbr` |
| Android SDK | `C:\android\sdk` — `android/local.properties` com `sdk.dir` |
| Projeto Capacitor | `android/app/build.gradle`, `applicationId` **`org.setad.seminario`** |
| SDK Android | `compileSdk` / `targetSdk` **36** (`android/variables.gradle`) |
| Versão 1º envio | `versionCode 1`, `versionName "1.0"` |
| Hook assinatura release | Final de `build.gradle` → `signing-release.gradle` se existir `keystore.properties` |
| **`android/keystore.properties`** | **Preenchido** (local, não commitar) |
| **Keystore de upload** | Configurado via `storeFile` no `keystore.properties` (`.jks` fora do Git) |
| **`app-release.aab`** | Existe em `android/app/build/outputs/bundle/release/` (gerado **09/12/2026**) |
| `js/app-config.js` | `https://setad.org.br/api` e site |
| API produção | `GET https://setad.org.br/api/health` → `ok: true` |
| URLs da loja no ar | Privacidade, exclusão conta aluno, conta revisor na API |
| D-U-N-S (organização Play) | Confirmado pelo responsável |
| Gráficos loja | `docs/play-console/graficos/` (feature 1024×500, ícone 512) |
| Tradução **pt-BR** | `docs/play-console/tradução para a play console/` |
| Textos / Data safety | `FICHA-LOJA-PT.md`, `DATA-SAFETY.md`, `NOTAS-REVISAO.md` |
| Screenshots gerados | Telefone, tablet 7"/10", computadores, Android XR, dobráveis — ver [SCREENSHOTS.md](./play-console/SCREENSHOTS.md) |
| Script capturas | `scripts/capture-play-screenshots.mjs` + `playwright` (`npm run play:screenshots-*`) |
| Playwright Chromium | `npx playwright install chromium` (após `npm install`) |

---

## Falta neste PC (antes do upload “definitivo”)

### 1. Sincronizar o WebView do APK

O bundle em disco pode estar **atrás** do código no Git (`www/` desatualizado na última verificação).

- [ ] Rodar **`npm run cap:sync`** na raiz do repositório.
- [ ] Conferir se `www/` reflete exclusão de conta, conta revisão, PWA atual, etc.

### 2. Regerar o AAB assinado

- [x] Primeiro AAB release já foi gerado (09/12/2026).
- [ ] **Novo** AAB **após** `cap:sync` (obrigatório antes do teste interno final).

**Recomendado:** Android Studio → **Build → Generate Signed App Bundle / APK** → **Android App Bundle** (evita problema de JDK no terminal).

**Terminal (opcional):** `gradlew bundleRelease` só com **JDK 21** no `JAVA_HOME`. Neste PC, JBR **25** no Gradle CLI costuma falhar (`Unsupported class file major version 69`). `java -version` no PATH pode ser **17** — insuficiente para o AGP atual.

Artefato:

`android/app/build/outputs/bundle/release/app-release.aab`

### 3. Teste no celular

- [ ] `npm run cap:android` → debug no aparelho **ou** instalar pelo link de **teste interno** na Play.
- [ ] Login aluno/professor, painéis, logout, fluxo de matrícula e link de exclusão de conta.

### 4. Backup e Git

- [ ] **Backup** do `.jks`, alias e senhas no cofre (não só em `keystore.properties`).
- [ ] **Commit + push** — screenshots, tradução, scripts e gráficos podem estar só locais (`git status`).

---

## Falta só na Play Console (não é no PC)

Checklist **clique a clique** → seção **“Checklist único — só o que falta clicar”** em [PUBLICACAO-PLAY-PENDENCIAS.md](./play-console/PUBLICACAO-PLAY-PENDENCIAS.md):

- Conta / criar app `org.setad.seminario`
- Teste interno → upload AAB → notas da versão
- Política do app (privacidade, acesso, Data safety, IARC, público)
- Ficha pt-BR + uploads por tipo de dispositivo
- Produção → revisão

---

## Antes de cada **novo** envio à Play (2º release em diante)

- [ ] `npm run cap:sync`
- [ ] Aumentar **`versionCode`** e **`versionName`** em `android/app/build.gradle`
- [ ] Novo AAB assinado → upload na faixa escolhida (teste ou produção)

---

## Revisão rápida do `build.gradle` (app)

- `applicationId "org.setad.seminario"` — correto.
- `versionCode 1` / `versionName "1.0"` — OK só para o **primeiro** upload.
- `release { minifyEnabled false }` — habitual em Capacitor.
- Assinatura release via `keystore.properties` — **ativa** neste PC.

---

## Comandos úteis

```powershell
cd "D:\PROJETOS CURSOR\site-projeto-setad"
npm run cap:sync
npm run cap:android
npm run play:graphics              # feature graphic + ícone 512
npm run play:screenshots           # telefone + dobrável (pacote completo)
npm run play:screenshots-tablet-7
npm run play:screenshots-tablet-10
npm run play:screenshots-computadores
npm run play:screenshots-android-xr
npm run play:screenshots-dobraveis
```

---

## Referências

- [PUBLICACAO-PLAY-PENDENCIAS.md](./play-console/PUBLICACAO-PLAY-PENDENCIAS.md) — estado geral + checklist da console  
- [SCREENSHOTS.md](./play-console/SCREENSHOTS.md) — pastas e proporções  
- [LOJAS-PLAY-APP-STORE.md](./LOJAS-PLAY-APP-STORE.md) — visão Play + App Store  
- [ANDROID-PLAY-STORE.md](./ANDROID-PLAY-STORE.md) — JDK, erros comuns, keystore  
- [CRIAR-KEYSTORE-ANDROID.md](./CRIAR-KEYSTORE-ANDROID.md) — se precisar rotacionar chave  