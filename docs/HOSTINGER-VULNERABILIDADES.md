# Vulnerabilidades npm na Hostinger

O painel **Node.js → Vulnerabilities** escaneia o `package-lock.json` do deploy. Em **17/12/2026** o repositório voltou a **`npm audit` → 0** (overrides `css-what` **8.1.0+**, `node-html-parser` **9.0.22+**, `semver` atualizado). Após `git push`, aguardar redeploy Git + algumas horas para o scan do hPanel atualizar.

## Varredura automática (API Hostinger)

1. hPanel → **API** → criar token (somente leitura + patch de vulnerabilidades, se disponível).
2. No Cursor: autenticar o MCP **Hostinger** (ícone de login nas ferramentas MCP).
3. No projeto: `npm run hostinger:vulns` (requer `@modelcontextprotocol/sdk` — `npm install` com devDependencies).

Sem token/MCP, use o painel **Node.js → Vulnerabilities** manualmente.

Em **28/11/2026** a Hostinger apontou **3 avisos** (todos patcháveis):

| Pacote | Versão antiga | Correção | IDs |
|--------|---------------|----------|-----|
| `@capacitor/android` | 7.6.9 | **7.6.11** | GHSA-2wpp-cw6c-mj9q, GHSA-jjx3-p5hf-mvvc |
| `@capacitor/ios` | 7.6.9 | **7.6.11** | GHSA-jjx3-p5hf-mvvc |

Risco no **servidor Node** (só API Express): **baixo** — Capacitor é `devDependency` e não roda em produção com `npm ci --omit=dev`. O scan ainda lê o lockfile; manter versões corrigidas elimina o alerta no hPanel.

Histórico: avisos anteriores (ex.: 17 itens) vinham de:

| Pacote | Origem | Risco no servidor SETAD |
|--------|--------|-------------------------|
| `tar` | `@capacitor/cli` / `@capacitor/assets` (dev) | Baixo em produção se **não** extrair tar de usuários |
| `sharp` | ícones PWA / Capacitor (dev) | Baixo se o servidor **não** processa imagens com sharp |
| `uuid` | cadeia Capacitor (dev) | Baixo em runtime da API |
| `nodemailer` | SMTP (produção) | Manter ≥ **10.3.1** (addressparser / SMTP AUTH) |
| `multer` | upload PDF (`contab-polos-pdf`) | Manter ≥ **2.3.0** (DoS em multipart; CVE 2025–2026) |

Os avisos Capacitor de nov/2026 vinham com `is_patchable: true` (patch via PR ou atualização manual no Git). Itens antigos `tar`/`sharp` costumavam vir com `is_patchable: false`.

## Correção no repositório (feito no `package.json`)

1. **`@capacitor/android`**, **`@capacitor/ios`**, **`@capacitor/core`**, **`@capacitor/cli`** → **7.6.11+** (nov/2026 — GHSA Capacitor WebView).
2. **`nodemailer`** → `^10.6.6` (produção; GHSA-w5r8-mmxv-957g, GHSA-qmf5-h269-h7pm — dez/2026).
3. **Express** (transitivo): `body-parser` ≥ 1.20.9, `qs` ≥ 6.16.1 — via `npm audit fix` no lockfile.
4. **Capacitor + `sharp`** em `devDependencies`; **`@capacitor/assets`** ≥ **4.0.0** (remove cadeia antiga `@capacitor/cli` 5.x dentro do pacote de ícones).
5. **`overrides`** forçam versões corrigidas nas dependências aninhadas:
   - `tar` → `^8.1.6` (node-tar; dez/2026)
   - `cross-spawn` → `^7.0.6`
   - `uuid` → `^11.1.1`
   - `glob` → `^14.0.6`, `minimatch` → `^11.0.8` (cadeia `@capacitor/cli` / rimraf)
   - `sharp` → `^0.35.5` (via `@capacitor/assets`)

## O que você precisa rodar localmente

```bash
cd site-projeto-setad
npm install
npm audit
git add package.json package-lock.json
git commit -m "fix: atualizar dependências e overrides de segurança npm"
git push origin main
```

No hPanel: **Redeploy** / pull do Git.

## Produção na Hostinger (importante)

Configure o build para **não instalar devDependencies** no servidor:

- Comando de instalação: `npm ci --omit=dev` (ou `npm install --omit=dev`)

Assim o runtime em produção só carrega: Express, SQLite, JWT, nodemailer, etc. — sem Capacitor/tar/sharp do ambiente de desenvolvimento.

## Verificar após o deploy

1. hPanel → Node.js → **Vulnerabilities** (o scan pode levar algumas horas para atualizar).
2. `curl https://SEU_DOMINIO/api/health`

## App Android (sua máquina)

Para `npm run cap:android` e ícones, use `npm install` **completo** (com devDependencies) apenas no PC de desenvolvimento, não no servidor.
