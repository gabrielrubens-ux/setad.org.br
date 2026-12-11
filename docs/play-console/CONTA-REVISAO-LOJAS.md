# Conta padrão — revisão Google Play / App Store

| Campo | Valor padrão |
|-------|----------------|
| E-mail | `gabrielrubens0@gmail.com` |
| Senha | `913572` |

## Onde funciona

- **Aluno** — `login-aluno.html` (e-mail + senha; matrícula fictícia no servidor).
- **Professor** — `login-professor.html`.
- **Direção, contabilidade, secretaria, coordenação** — `login-direcao.html` (mesma senha; escolha da área após entrar, se necessário).

## Servidor

Arquivo: `server/conta-revisao-lojas.js` — executado em `server/index.js` ao subir a API.

Variáveis opcionais no Hostinger (Node):

- `SETAD_CONTA_REVISAO_EMAIL`
- `SETAD_CONTA_REVISAO_SENHA`

## Play Console

Texto para colar no formulário: [NOTAS-REVISAO.md](./NOTAS-REVISAO.md).

Após publicar, considere rotacionar a senha e atualizar as variáveis de ambiente.