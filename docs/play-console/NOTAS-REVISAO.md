# Notas para o revisor — Google Play

Cole no campo **Notas para o revisor** (ou **Instruções de login**) na Play Console.

---

## Texto pronto (inglês + português, se o campo aceitar só um idioma use o bloco em inglês)

```
SETAD mobile app — WebView of the official portal (https://setad.org.br).

Test account (all areas that use e-mail + password):

E-mail: gabrielrubens0@gmail.com
Password: 913572

How to test:
1. Open the app → choose Student / Teacher / Management (Direção) as needed.
2. Enter the e-mail and password above.

Student area: login-aluno → same credentials (demo enrollment on server).
Teacher area: login-professor → same credentials.
Institutional areas (Direction, Accounting, Secretariat, Academic coordination):
  login-direcao.html → same credentials → pick the area on screen if prompted.

No real third-party student data — institutional demo only.

Support: recepcao@setad.org.br
Privacy policy: https://setad.org.br/privacidade.html
```

---

## Detalhes técnicos (equipe SETAD)

- A API em produção **recria/sincroniza** essa conta a cada reinício (`server/conta-revisao-lojas.js`).
- Perfis institucionais: direção, contabilidade, secretaria, coordenação pedagógica.
- Matrícula fictícia ligada ao mesmo e-mail para testar a área do aluno.
- Para alterar e-mail ou senha sem mudar código: variáveis `SETAD_CONTA_REVISAO_EMAIL` e `SETAD_CONTA_REVISAO_SENHA` no hPanel (Node).

**Segurança:** troque a senha após aprovação na loja ou restrinja o uso via variáveis de ambiente em produção.