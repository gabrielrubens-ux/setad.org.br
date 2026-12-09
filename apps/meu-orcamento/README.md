# Meu Orçamento

PWA mobile-first para criar orçamentos de serviços, enviar link seguro ao cliente, receber aprovação com assinatura no canvas, gerar PDF e cobrar via Asaas (PIX/boleto) ou depósito/transferência.

App isolado em `apps/meu-orcamento/` — não altera as páginas institucionais do SETAD.

## Stack escolhida

| Camada | Tecnologia |
|--------|------------|
| Frontend / PWA | Next.js 15 (App Router) + TypeScript + Tailwind |
| Auth | Cookie `httpOnly` + hash SHA-256 do token; senha com bcrypt |
| Banco | **SQLite** via Prisma (dev). Migração para Postgres: ver abaixo |
| PDF | `pdfkit` no servidor |
| Pagamentos | Cliente Asaas com **modo mock** (`ASAAS_MOCK=true`) e sandbox |

### Migrar SQLite → Postgres

1. Em `prisma/schema.prisma`, troque `provider = "sqlite"` por `provider = "postgresql"`.
2. Defina `DATABASE_URL="postgresql://USER:SENHA@HOST:5432/meu_orcamento"`.
3. Rode `npx prisma migrate deploy` (ou `migrate dev` em desenvolvimento).

## Como rodar

```bash
cd apps/meu-orcamento
cp .env.example .env   # ajuste SESSION_SECRET
npm install
npx prisma migrate dev
npm run seed           # cria prestador bootstrap + serviços exemplo
npm run dev            # http://localhost:3000
```

### Credenciais de desenvolvimento (seed)

Se usar o `.env` de exemplo / seed padrão:

- E-mail: `rubens@local.test`
- Senha: `senha-dev-123`

No primeiro deploy sem seed, use `/registro` (só funciona se ainda não houver prestador).

## Clientes (base cadastrada)

- Cliente salvo por **CPF ou CNPJ** (único por prestador).
- No orçamento: **3+ letras** no campo Cliente → lista de sugestões.
- Menu **Clientes** → cadastro e busca.
- Salvar orçamento atualiza/cria o cadastro automaticamente.

## Fluxo principal

1. Prestador faz login → cria orçamento (seções/itens, dias, desconto, validade).
2. **Gerar / renovar link** → compartilha `/o/<token>` (WhatsApp etc.).
3. Cliente vê, aprova ou recusa; se aprovar, assina no canvas.
4. Prestador baixa PDF assinado e inicia cobrança:
   - **PIX / boleto**: Asaas (mock ou sandbox)
   - **Depósito / transferência**: mostra dados bancários do perfil; prestador marca como pago
5. Webhook Asaas (`POST /api/webhooks/asaas`) atualiza status automaticamente.

## Asaas sandbox

1. Crie conta em [sandbox.asaas.com](https://sandbox.asaas.com).
2. Copie a API key para `ASAAS_API_KEY`.
3. Defina `ASAAS_MOCK=false` e `ASAAS_BASE_URL=https://api-sandbox.asaas.com/v3`.
4. Configure webhook apontando para `https://SEU_DOMINIO/api/webhooks/asaas` com header/token `ASAAS_WEBHOOK_TOKEN`.
5. Teste PIX/boleto; confirme eventos `PAYMENT_RECEIVED` / `PAYMENT_CONFIRMED`.

Com `ASAAS_MOCK=true` (padrão sem chave), o app gera cobranças fictícias sem chamar a API.

## Segurança (MVP)

- Sessão em cookie `httpOnly` + `SameSite=Lax` (+ `Secure` em produção)
- Hash de senha (bcrypt) e hash do token de sessão
- Rate limit em login, registro e rotas públicas
- Validação Zod em entradas
- CSRF via `Sec-Fetch-Site` / Origin
- Tokens públicos opacos com validade (`LINK_VALIDADE_DIAS`)
- Headers: `X-Frame-Options`, `nosniff`, `Referrer-Policy`, HSTS em produção
- Secrets apenas em variáveis de ambiente
- Isolamento por `prestadorId` / token — sem vazar outros orçamentos

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `start` | Produção |
| `npm run seed` | Prestador + catálogo inicial |
| `npx prisma studio` | Inspeção do banco |

## Pendências pós-MVP

- Conta Asaas real (produção) e domínio HTTPS
- Publicação nas lojas (Capacitor / TWA)
- Multi-usuário / equipe
- Relatórios financeiros (superávit/déficit, linguagem institucional)
