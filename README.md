# Dicas FF
## Gerar o APK no computador
Requer Node 22, JDK 21 e Android Studio.
    npm install
    npx cap add android
    npx cap sync
    cd android && ./gradlew assembleDebug     (Windows: gradlew.bat assembleDebug)
APK: android/app/build/outputs/apk/debug/app-debug.apk
## Sem computador potente
Envie esta pasta (inclusive .github) para um repositório no GitHub, abra Actions > Gerar APK e baixe o arquivo dicas-ff-apk.
## Antes de publicar
- O APK de debug serve para testes. A Play Store exige um pacote assinado (AAB).
- Troque o appId. Este é um app de fãs, sem vínculo com a Garena.
- Os valores de sensibilidade são exemplos não testados. Os sons são sintéticos, não são os do jogo.
