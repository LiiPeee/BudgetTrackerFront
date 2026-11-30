# Publicar o app Android

## 1. Antes do primeiro envio: nome e identificador

O identificador (`app.budgettracker.mobile`, provisório) **não pode mudar** depois do primeiro envio
à Play Store. Para trocar, altere nos quatro lugares:

| Arquivo | O quê |
|---|---|
| `capacitor.config.ts` | `appId` e `appName` |
| `android/app/build.gradle` | `namespace` e `applicationId` |
| `android/app/src/main/res/values/strings.xml` | `app_name`, `title_activity_main`, `package_name`, `custom_url_scheme` |
| `android/app/src/main/java/...` | pasta e `package` de `MainActivity.java` e `WindowBackgroundPlugin.java` |

O teste do emulador (`e2e/android/app.android.ts`) também tem o identificador na constante `APP`.

## 2. Criar a chave de assinatura

Uma vez só. Guarde o arquivo e as senhas em um gerenciador de senhas: sem eles não há como
atualizar o app. **Nunca** coloque o arquivo no repositório.

```powershell
keytool -genkeypair -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

## 3. Cadastrar a chave no GitHub

Em Settings > Secrets and variables > Actions do repositório do front, ou pelo `gh`. O primeiro
comando copia o arquivo em base64 para a área de transferência:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload-keystore.jks")) | Set-Clipboard
```

| Segredo | Valor |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | o texto copiado |
| `ANDROID_KEYSTORE_PASSWORD` | senha do arquivo |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | senha da chave |

## 4. Login com Google

No Google Cloud Console, no mesmo projeto do client ID da web:

1. Crie um client ID do tipo **Android** com o identificador do app e a impressão SHA-1 da chave:

```powershell
keytool -list -v -keystore upload-keystore.jks -alias upload
```

2. Depois do primeiro envio, a Play Store assina o app com a chave **dela**. Crie um segundo client
   ID Android com a SHA-1 que aparece em Play Console > Configuração > Assinatura de apps.
3. No GitHub, crie a **variável** `MOBILE_GOOGLE_CLIENT_ID` com o client ID **da Web** (não o do
   Android). É o mesmo que a API já usa; o botão aparece no app a partir daí.

Para o botão funcionar também no APK de depuração, crie outro client ID Android com a SHA-1 da
chave de depuração.

## 5. Abrir os links do e-mail no app

O link de confirmação de e-mail (`/verify-email/...`) abre o app quando o site declara que confia
nele. Depois de criar a chave, publique no front o arquivo `public/.well-known/assetlinks.json`:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "app.budgettracker.mobile",
      "sha256_cert_fingerprints": ["SHA-256 DA CHAVE", "SHA-256 DA CHAVE DA PLAY STORE"]
    }
  }
]
```

As impressões SHA-256 aparecem no `keytool -list -v` (item 4) e no Play Console. O site usado é a
variável `MOBILE_APP_LINK_HOST` (padrão: `expense-tracker-v2-front.vercel.app`) e precisa ser o
mesmo de `FrontEndUrl` na API. Sem o arquivo, o link continua abrindo no navegador, como hoje.

## 6. Gerar o pacote

Para o link de download do README, marque **publish** ao rodar o workflow: o APK vira uma versão em
Releases. Enquanto a chave não estiver cadastrada, sai assinado com uma chave descartável e marcado
como teste. A versão informada precisa ser igual ou maior que `App__MinimumVersion` da API.

Actions > **Android release** > Run workflow, informando a versão (ex.: `1.0.0`). O artefato traz o
`.aab` (para a Play Store) e um `.apk` assinado (para instalar direto no aparelho).

Se uma versão antiga precisar ser bloqueada, defina `App__MinimumVersion` na API: quem estiver abaixo
verá a tela "Atualize o app".
