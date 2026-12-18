# Abertura animada — app Android SETAD

Ao abrir o app nativo (Capacitor), o usuário vê primeiro uma **animação com a logo SETAD** (~2,8 s) e depois a página inicial do portal.

## Arquivos

| Arquivo | Função |
|---------|--------|
| `css/app-splash-intro.css` | Visual da animação (logo, anéis, barra de progresso) |
| `js/app-splash-intro.js` | Só no app nativo; controla tempo e remove o overlay |
| `assets/videos/setad-splash-intro.mp4` | Vídeo de fundo opcional (gerado por script) |
| `capacitor.config.json` | `launchAutoHide: false` — splash nativo até a animação assumir |

No **navegador** e no PWA a animação **não** aparece.

## Gerar o vídeo de fundo (opcional)

Requer **ffmpeg** no PATH:

```powershell
cd "D:\PROJETOS CURSOR\site-projeto-setad"
npm run app:splash-video
```

Sem MP4, a animação CSS continua funcionando.

## Enviar à Google Play (versão com splash)

```powershell
cd "D:\PROJETOS CURSOR\site-projeto-setad"
npm run cap:sync
```

Depois no Android Studio: **Build → Generate Signed App Bundle**.

AAB gerado:

`android/app/build/outputs/bundle/release/app-release.aab`

Versão atual do projeto: **`versionCode 10`** · **`versionName 1.0.9`**.

Na Play Console: nova versão → upload do AAB → notas da versão (ex.: *Abertura animada com logo institucional*).