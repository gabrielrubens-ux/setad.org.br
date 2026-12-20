# Conta de teste — colaboradores SETAD (aluno e professor)

| Campo | Valor padrão |
|-------|----------------|
| E-mail | `teste.portal@setad.org.br` |
| Senha | `SetadPortal2025` |

## Uso

- **Área do aluno** — `login-aluno.html`
- **Área do professor** — `login-professor.html`

A mesma conta entra nas duas áreas; o servidor ajusta o perfil conforme a tela de login. Os dados são fictícios (matrícula de demonstração).

## Servidor

Arquivo: `server/conta-teste-colaboradores.js` — sincronizado em `server/index.js` ao subir a API.

Variáveis opcionais no Hostinger (Node):

- `SETAD_CONTA_TESTE_PORTAL_EMAIL`
- `SETAD_CONTA_TESTE_PORTAL_SENHA`

O aviso nas telas de login lê os valores de `js/conta-teste-portal-setad.js`. Se alterar só no servidor, atualize esse arquivo (ou as duas fontes) para o texto exibido bater com a senha real.

## Conta de revisão de lojas

Para Google Play / App Store, continue usando a conta documentada em [CONTA-REVISAO-LOJAS.md](./play-console/CONTA-REVISAO-LOJAS.md).

## Segurança

- Não cadastre dados reais de alunos nessa conta.
- Após divulgar amplamente, rotacione a senha pelas variáveis de ambiente e atualize `js/conta-teste-portal-setad.js`.