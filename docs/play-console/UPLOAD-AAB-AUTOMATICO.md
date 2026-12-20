# Upload automático do AAB (Play Console)

Com a **Google Play Developer API** e uma **conta de serviço**, o agente ou o terminal envia o `app-release.aab` **sem abrir o arquivo no Explorer** e sem upload manual no site.

## O que o projeto oferece

| Comando | Ação |
|--------|------|
| `npm run play:bundle` | Gera o AAB (`android/.../app-release.aab`) |
| `npm run play:upload` | Envia o AAB para a faixa configurada (padrão: **teste interno**) |
| `npm run play:track` | Lista o release ativo na faixa (via API; confere se o upload “pegou”) |
| `npm run play:publish` | `cap:sync` → bundle → upload |

**Onde ver no Console:** o padrão `SETAD_PLAY_TRACK=internal` publica em **Testar e lançar → Teste interno**, não em **Visão geral da publicação / Envios para publicação** (essa área é focada em **Produção**). Na produção o app pode continuar no `versionCode` antigo até você promover ou enviar com `SETAD_PLAY_TRACK=production`.

Variáveis úteis:

- `SETAD_PLAY_TRACK` — `internal` (padrão), `alpha`, `beta`, `production`
- `SETAD_PLAY_RELEASE_NOTES` — notas da versão (pt-BR)
- `SETAD_PLAY_SERVICE_ACCOUNT_FILE` — caminho do JSON (padrão: `secrets/play-service-account.json`)

## Configuração única (Play Console + Google Cloud)

1. **Google Cloud Console** (mesmo projeto ligado à Play, se já existir):
   - Ative a API **Google Play Android Developer API**.
   - **IAM → Contas de serviço** → criar conta → **Chaves** → JSON → salvar como  
     `secrets/play-service-account.json` (pasta `secrets/` na raiz do repo; **não commite**).

2. **Play Console** → **Configurações** (ícone engrenagem) → **Acesso à API**:
   - Vincular o projeto Google Cloud.
   - **Convidar usuários** → adicionar o e-mail da conta de serviço (`...@....iam.gserviceaccount.com`).
   - Permissões mínimas sugeridas:
     - **Ver informações do app e baixar relatórios em massa (somente leitura)** — opcional
     - **Criar e publicar versões em teste** (para `internal` / `alpha` / `beta`)
     - **Criar e publicar versões em produção** — só se usar `SETAD_PLAY_TRACK=production`

3. Aguarde alguns minutos após conceder permissão (propagação Google).

4. Teste no PC:

   ```bash
   npm run play:bundle
   npm run play:upload
   ```

5. **Aviso de atualização no celular:** após `play:upload`, o script atualiza `config/versao-app-android.json`. Faça **deploy no Hostinger** (API em produção) para que apps antigos vejam o aviso ao reabrir. Alinhe também `versionCode` / `versionName` em `android/app/build.gradle` antes do bundle.

## Pedido ao agente no Cursor

Depois da configuração acima, você pode pedir:

> Publica na Play: cap sync, AAB e upload no teste interno.

O agente roda `npm run play:publish` (ou os passos separados). O JSON fica só na sua máquina em `secrets/`.

## Limitações

- O **navegador integrado** do Cursor **não substitui** isso: exige login Google/2FA e não há API de upload pela web de forma estável.
- **Produção** (`SETAD_PLAY_TRACK=production`) só use quando revisão e checklist da loja estiverem ok.
- Mantenha backup do **keystore de upload** (`setad-upload.jks`) — a API não substitui assinatura local do AAB.

## Pacote do app

`org.setad.seminario` (igual ao `applicationId` em `android/app/build.gradle`).