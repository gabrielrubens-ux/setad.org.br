# Screenshots — Google Play

A Play exige capturas de **telefone** (mínimo 2; recomendado 4–8). Resolução típica: entre **320 px e 3840 px** no lado menor (use o tamanho nativo do aparelho ou emulador).

## Cenas sugeridas

1. Tela inicial / landing (site no app)  
2. Login do aluno  
3. Painel do aluno (após login)  
4. Matrícula ou polos (opcional)

## Como capturar

1. `npm run cap:sync`
2. Android Studio → Run no emulador Pixel ou celular USB.
3. **Power + Volume down** no aparelho, ou ícone de câmera na barra do emulador.
4. Salvar PNGs em `docs/play-console/graficos/screenshots/` (crie a pasta ao exportar).

## Gerar automaticamente (recomendado)

Capturas **1080×1920** (9:16), PNG ≤ 8 MB, a partir do site em produção e conta de revisão:

```bash
npm install
npx playwright install chromium
npm run play:screenshots
```

Variáveis opcionais: `SETAD_SCREENSHOT_BASE`, `SETAD_CONTA_REVISAO_EMAIL`, `SETAD_CONTA_REVISAO_SENHA`.

## Android XR

Pasta: [`graficos/android xr/`](./graficos/android%20xr/) — **4 a 8** capturas (7× **16:9** em 2560×1440 + 1× **9:16** em 1440×2560). Cada lado entre **720 e 7680 px**, PNG/JPEG ≤ **15 MB**.

```bash
npm run play:screenshots-android-xr
```

## Computadores (Chromebook / desktop)

Pasta: [`graficos/computadores/`](./graficos/computadores/) — **4 a 8** capturas (7× **16:9** em 2560×1440 + 1× **9:16** em 1440×2560). Cada lado entre **1080 e 7680 px**, PNG/JPEG ≤ 8 MB.

```bash
npm run play:screenshots-computadores
```

## Tablet 10 polegadas

Pasta: [`graficos/tablet 10 polegadas/`](./graficos/tablet%2010%20polegadas/) — até 8 capturas (7× **9:16** em 1600×2560 + 1× **16:9** em 2560×1440). Cada lado entre **1080 e 7680 px**.

```bash
npm run play:screenshots-tablet-10
```

## Tablet 7 polegadas

Pasta: [`graficos/tablet 7 polegadas/`](./graficos/tablet%207%20polegadas/) — até 8 capturas (7× **9:16** em 1200×1920 + 1× **16:9** em 1920×1080).

```bash
npm run play:screenshots-tablet-7
```

## Dispositivos dobráveis

Pasta: [`graficos/dispositivos dobraveis/`](./graficos/dispositivos%20dobraveis/) — **3 a 8** capturas. Obrigatórias na Play: **1:1** e **4:3** (tela aberta) + **10:16** (tela externa fechada). Extras nas proporções 3:4, 16:10, 16:9, 9:16. PNG/JPEG ≤ **8 MB**, lados **960–3840 px**.

```bash
npm run play:screenshots-dobraveis
```

| Arquivo | Proporção | Resolução |
|---------|-----------|-----------|
| `01-tela-aberta-1x1.png` | 1:1 | 1920×1920 |
| `02-tela-aberta-4x3.png` | 4:3 | 2560×1920 |
| `03-tela-fechada-10x16.png` | 10:16 | 1200×1920 |
| `04-proporcao-3x4.png` | 3:4 | 1440×1920 |
| `05-proporcao-16x10.png` | 16:10 | 2560×1600 |
| `06-proporcao-16x9.png` | 16:9 | 2560×1440 |
| `07-proporcao-9x16.png` | 9:16 | 1440×2560 |
| `08-tela-aberta-4x3-matricula.png` | 4:3 | 2560×1920 |

Não versione prints com **CPF, notas reais ou dados sensíveis** — use conta de teste.