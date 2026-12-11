# Google Play — o que falta e o que já está pronto

Atualizado em **28/11/2026** (após deploy do site). D-U-N-S da organização: **confirmado pelo responsável**.

Pacote Android: **`org.setad.seminario`** · Nome do app: **SETAD**

---

## Já pronto (repositório + produção)

| Item | Onde |
|------|------|
| App Capacitor 7 (`webDir: www`) | `capacitor.config.json` |
| API produção no app | `js/app-config.js` → `https://setad.org.br/api` |
| API no ar | `GET https://setad.org.br/api/health` → `ok: true` |
| Política de privacidade (URL loja) | https://setad.org.br/privacidade.html |
| `www/` sincronizado | `npm run cap:sync` |
| Ícones e splash Android | `npm run cap:assets:android` |
| Gráficos para colar na Play | `docs/play-console/graficos/` |
| Textos da ficha (PT) | `docs/play-console/FICHA-LOJA-PT.md` |
| Respostas Data safety | `docs/play-console/DATA-SAFETY.md` |
| `versionCode` 1 / `versionName` 1.0 | `android/app/build.gradle` (1º envio) |
| Permissão declarada | Só `INTERNET` (`AndroidManifest.xml`) |
| Assinatura Gradle | `signing-release.gradle` + exemplo `keystore.properties.example` |
| SDK / projeto local | `android/local.properties` presente |

---

## Falta — só você / Play Console (não dá para automatizar daqui)

### A. Conta e organização (Play Console)

- [ ] Conta **Google Play Console** ativa (taxa única ~US$ 25) — perfil **organização** (SETAD).
- [x] **D-U-N-S** — OK (informado).
- [ ] Concluir verificação de identidade / contato da organização na Google (se ainda houver etapa aberta).
- [ ] Criar o app com pacote **`org.setad.seminario`** (não pode mudar depois).

### B. Keystore e AAB (bloqueio técnico local)

- [ ] Criar **keystore de upload** (senhas fora do Git) — [CRIAR-KEYSTORE-ANDROID.md](../CRIAR-KEYSTORE-ANDROID.md).
- [ ] `android/keystore.properties` preenchido (**não existe hoje**).
- [ ] Gerar **`app-release.aab`** assinado:
  - **Recomendado:** Android Studio → **Build → Generate Signed App Bundle / APK**.
  - Terminal: JDK **21** no `JAVA_HOME` (Gradle CLI falha com JBR 25 neste PC).

Artefato esperado:

`android/app/build/outputs/bundle/release/app-release.aab`

### C. Testes obrigatórios antes de produção

- [ ] Rodar **debug** no celular: `npm run cap:android`.
- [ ] Login aluno (e-mail + código), painel aluno, professor se aplicável, logout.
- [ ] Upload do AAB na faixa **Teste interno** → validar instalação → só depois **Produção**.

### D. Ficha da loja (formulários na Play Console)

Use os arquivos desta pasta:

- [ ] **Título, descrições, categoria** → [FICHA-LOJA-PT.md](./FICHA-LOJA-PT.md)
- [ ] **Feature graphic** 1024×500 → `graficos/feature-graphic-1024x500.png`
- [ ] **Ícone da loja** 512×512 → `graficos/icone-loja-512.png` (ou versão sem fundo, conforme preview)
- [ ] **Screenshots** de telefone (mín. 2, ideal 4–8): **capturar do app** (login, home, portal aluno, matrícula) — ver [SCREENSHOTS.md](./SCREENSHOTS.md)
- [ ] **Data safety** → [DATA-SAFETY.md](./DATA-SAFETY.md)
- [ ] **Classificação de conteúdo** (questionário IARC): educação, sem violência adulta, sem compras in-app (ajustar se mudar pagamento no app).
- [ ] **Público-alvo**: 18+ ou faixa etária que a Google pedir para app educacional institucional (sem conteúdo infantil direcionado).
- [ ] E-mail de suporte: **recepcao@setad.org.br**
- [x] **Conta de teste** para o revisor → [NOTAS-REVISAO.md](./NOTAS-REVISAO.md) e [CONTA-REVISAO-LOJAS.md](./CONTA-REVISAO-LOJAS.md) (`gabrielrubens0@gmail.com` / senha padrão no servidor).

### E. Declarações comuns

- [ ] **Anúncios:** app **não exibe anúncios** de terceiros.
- [ ] **Compras no app:** hoje o fluxo financeiro é via portal/web; marcar conforme o que estiver acessível **dentro do APK** no envio (se só login + conteúdo institucional, normalmente **sem compras in-app**).
- [ ] **COVID / saúde / crianças:** não se aplica (app educacional teológico).

---

## Ordem sugerida (etapas)

1. Keystore + `keystore.properties`
2. `npm run cap:sync`
3. AAB assinado (Studio)
4. Teste interno na Play + celular
5. Screenshots + gráficos + textos (colar da pasta `play-console`)
6. Data safety + classificação + privacidade (URL já pronta)
7. Enviar para revisão **Produção**

---

## Comandos rápidos (PC Rubens)

```powershell
cd "D:\PROJETOS CURSOR\site-projeto-setad"
npm run cap:sync
npm run play:graphics    # feature graphic + ícone 512
npm run cap:android      # abrir Android Studio
```

---

## Referências

- [CHECKLIST-PLAY-PC.md](../CHECKLIST-PLAY-PC.md)
- [ANDROID-PLAY-STORE.md](../ANDROID-PLAY-STORE.md)
- [LOJAS-PLAY-APP-STORE.md](../LOJAS-PLAY-APP-STORE.md)