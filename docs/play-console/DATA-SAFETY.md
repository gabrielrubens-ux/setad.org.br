# Google Play — Data safety (rascunho de respostas)

Alinhe com `privacidade.html` e com o que o app **realmente** coleta via WebView + API. Revise antes de publicar.

## Visão geral

| Pergunta | Resposta sugerida |
|----------|-------------------|
| O app coleta ou compartilha dados? | **Sim, coleta** (login e dados acadêmicos quando o usuário usa o portal) |
| Todos os dados são criptografados em trânsito? | **Sim** (HTTPS para setad.org.br) |
| Os usuários podem solicitar exclusão dos dados? | **Sim** — URL de exclusão da conta do aluno: https://setad.org.br/exclusao-conta-aluno.html (e-mail + senha); também recepcao@setad.org.br |
| O app segue a Política de famílias da Google? | **Não se aplica** (público adulto / institucional educacional superior) |

## Tipos de dados (marque conforme uso real no login aluno/professor)

### Informações pessoais

| Tipo | Coletado | Compartilhado | Obrigatório | Finalidade |
|------|----------|---------------|-------------|------------|
| Nome | Sim | Não (exceto prestadores essenciais / lei) | Sim (cadastro) | Conta e identificação acadêmica |
| Endereço de e-mail | Sim | Não | Sim (login) | Autenticação e comunicação institucional |
| IDs de usuário | Sim | Não | Sim | Sessão e perfil no portal |

### Fotos e vídeos

| Tipo | Coletado | Nota |
|------|----------|------|
| Fotos | Opcional | Se o aluno enviar foto de identificação no perfil |

### Informações financeiras

| Tipo | Coletado | Nota |
|------|----------|------|
| Informações de pagamento do usuário | Pode constar | Registros de mensalidades **institucionais** no portal (não é app de compras da Google Play) |

### Atividade no app

| Tipo | Coletado | Nota |
|------|----------|------|
| Interações no app | Limitado | Navegação no WebView; logs técnicos de API no servidor |

### Informações e desempenho do app

| Tipo | Coletado | Nota |
|------|----------|------|
| Logs de falhas | Opcional / servidor | Se não usar Crashlytics nativo, marque **Não** para SDK de terceiros no app |

## Declarações adicionais

- **Anúncios:** Não.
- **Venda de dados:** Não.
- **Conta obrigatória:** Sim, para área do aluno/professor/equipe (área pública do site pode ser vista sem conta; o recurso principal exige login).

## Segurança das práticas

- Dados em trânsito: TLS (HTTPS).
- Autenticação: token de sessão no dispositivo (ver seção app móvel em `privacidade.html`).