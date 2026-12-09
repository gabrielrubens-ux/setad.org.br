# OrçaJá

PWA mobile-first para criar orçamentos de serviços, enviar link seguro ao cliente, receber aprovação com assinatura no canvas, gerar PDF e cobrar via Asaas (PIX/boleto) ou depósito/transferência.

**OrçaJá é um produto independente.** Não há integração, parceria ou vínculo de marca com outros sites ou organizações — o código vive neste repositório apenas por conveniência de hospedagem do monorepo.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend / PWA | Next.js 15 (App Router) + TypeScript + Tailwind |
| Auth | Cookie `httpOnly` + bcrypt |
| Banco | Postgres + Prisma 5 (inclui banco no Grok Build) |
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

Se alterações não aparecerem: confira que está em `apps/orcaja`, rode `git pull`, reinicie `npm run dev`, e no navegador limpe dados do site (o PWA não usa cache em `localhost`).

Primeiro acesso: cadastre-se em **/registro**, ou (só em desenvolvimento local) preencha `BOOTSTRAP_EMAIL` e `BOOTSTRAP_SENHA` no `.env` e execute `npm run seed`. Não use o seed em ambiente publicado.

## Referência de UX

Fluxo inspirado em apps do segmento (modelos por profissão, 3 passos Crie → Envie → Feche, WhatsApp). Ex.: [fazerorcamento.com](https://fazerorcamento.com/).

## Clientes

- Cadastro por CPF/CNPJ
- Busca com 3+ letras no campo cliente do orçamento
- Menu **Clientes** para cadastro manual

## Asaas

Ver `.env.example` (`ASAAS_MOCK=true` sem chave).

## Publicação privada (Grok Build)

- Escolha visibilidade **privado** ao confirmar a publicação.
- No painel de segredos do Cursor, configure `BOOTSTRAP_EMAIL`, `BOOTSTRAP_SENHA` e `SESSION_SECRET` (nunca commitar senhas no repositório).
- No primeiro deploy com bootstrap definido, o `start` cria o prestador automaticamente; sem bootstrap, use **/registro** (só com banco vazio).