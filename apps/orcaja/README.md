# OrçaJá

PWA mobile-first para criar orçamentos de serviços, enviar link seguro ao cliente, receber aprovação com assinatura no canvas, gerar PDF e cobrar via Asaas (PIX/boleto) ou depósito/transferência.

**OrçaJá é um produto independente.** Não há integração, parceria ou vínculo de marca com outros sites ou organizações — o código vive neste repositório apenas por conveniência de hospedagem do monorepo.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend / PWA | Next.js 15 (App Router) + TypeScript + Tailwind |
| Auth | Cookie `httpOnly` + bcrypt |
| Banco | SQLite + Prisma 5 (caminho para Postgres no schema/README) |
| PDF | `pdfkit` |
| Pagamentos | Asaas (mock/sandbox) + webhook |

## Ícones PWA

Letras **OJ** em laranja (`#EA580C`) + faixa teal. Regenerar (requer `pip install pillow`):

```bash
npm run icons
```

## Como rodar

```bash
cd apps/orcaja
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

Abra **http://localhost:3000**

Primeiro acesso: cadastre-se em **/registro**, ou (só em desenvolvimento local) preencha `BOOTSTRAP_EMAIL` e `BOOTSTRAP_SENHA` no `.env` e execute `npm run seed`. Não use o seed em ambiente publicado.

## Referência de UX

Fluxo inspirado em apps do segmento (modelos por profissão, 3 passos Crie → Envie → Feche, WhatsApp). Ex.: [fazerorcamento.com](https://fazerorcamento.com/).

## Clientes

- Cadastro por CPF/CNPJ
- Busca com 3+ letras no campo cliente do orçamento
- Menu **Clientes** para cadastro manual

## Asaas

Ver `.env.example` (`ASAAS_MOCK=true` sem chave).

## Migrar SQLite → Postgres

1. `provider = "postgresql"` em `prisma/schema.prisma`
2. `DATABASE_URL` Postgres
3. `npx prisma migrate deploy`