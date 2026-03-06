# Generar APK - MediSync.Mobile

Guia para compilar y generar el APK del proyecto **MediSync.Mobile** (Ionic 8 + Angular 20 + Capacitor 8).

---

## Requisitos previos

1. **Node.js** (v18 o superior) y **npm**
2. **Android Studio** instalado con:
   - Android SDK (API level 34 recomendado)
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
3. **Java JDK 17** (requerido por Gradle)
4. **Variables de entorno** configuradas:
   - `ANDROID_HOME` apuntando al SDK de Android (ej: `C:\Users\<tu-usuario>\AppData\Local\Android\Sdk`)
   - `JAVA_HOME` apuntando al JDK 17
   - Agregar al `PATH`: `%ANDROID_HOME%\platform-tools` y `%ANDROID_HOME%\tools`

Para verificar que todo esta configurado:

```bash
node -v
npm -v
java -version
adb --version
```

---

## Pasos para generar el APK

### 1. Instalar dependencias del proyecto

```bash
cd MediSync.Mobile
npm install
```

### 2. Compilar el proyecto Angular

```bash
npm run build
```

Esto genera la carpeta `www/` con los archivos web listos para empaquetar.

Para una build de produccion optimizada:

```bash
ng build --configuration production
```

### 3. Agregar la plataforma Android (solo la primera vez)

```bash
npx cap add android
```

Esto crea la carpeta `android/` con el proyecto nativo.

### 4. Sincronizar el proyecto web con Android

```bash
npx cap sync android
```

> **Importante:** Ejecutar `cap sync` cada vez que se modifique el codigo web o se instalen/actualicen plugins de Capacitor.

### 5. Abrir el proyecto en Android Studio (opcional)

```bash
npx cap open android
```

Desde Android Studio puedes compilar, depurar y generar el APK con la interfaz grafica.

### 6. Generar el APK por linea de comandos

#### APK de debug

```bash
cd android
./gradlew assembleDebug
```

El APK se genera en:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

#### APK de release (sin firmar)

```bash
cd android
./gradlew assembleRelease
```

El APK se genera en:

```
android/app/build/outputs/apk/release/app-release-unsigned.apk
```

---

## Firmar el APK de release

Para distribuir el APK (Google Play Store o instalacion directa) se necesita firmarlo.

### 1. Generar un keystore (solo la primera vez)

```bash
keytool -genkey -v -keystore medisync-release.keystore -alias medisync -keyalg RSA -keysize 2048 -validity 10000
```

> Guardar el archivo `.keystore` y la contrasena en un lugar seguro. **No subir el keystore al repositorio.**

### 2. Firmar el APK

```bash
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore medisync-release.keystore android/app/build/outputs/apk/release/app-release-unsigned.apk medisync
```

### 3. Alinear el APK

```bash
zipalign -v 4 android/app/build/outputs/apk/release/app-release-unsigned.apk medisync-release.apk
```

---

## Alternativa: Firmar desde Gradle

Agregar la configuracion de firma en `android/app/build.gradle`:

```groovy
android {
    signingConfigs {
        release {
            storeFile file('../../medisync-release.keystore')
            storePassword 'TU_PASSWORD'
            keyAlias 'medisync'
            keyPassword 'TU_KEY_PASSWORD'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

Luego ejecutar:

```bash
cd android
./gradlew assembleRelease
```

El APK generado ya estara firmado y listo para distribuir.

---

## Resumen rapido de comandos

```bash
# Desde la carpeta MediSync.Mobile
npm install
npm run build
npx cap sync android      # o "npx cap add android" la primera vez
cd android
./gradlew assembleDebug    # APK de debug
./gradlew assembleRelease  # APK de release
```

---

## Nota sobre el appId

El archivo `capacitor.config.ts` actualmente tiene el appId por defecto:

```typescript
appId: 'io.ionic.starter'
```

**Antes de generar un APK de release**, cambiar esto a un identificador unico, por ejemplo:

```typescript
appId: 'com.medisync.mobile'
```

Despues de cambiar el `appId`, eliminar la carpeta `android/` y volver a ejecutar `npx cap add android`.

---

## Solucion de problemas comunes

| Problema | Solucion |
|---|---|
| `ANDROID_HOME` no encontrado | Configurar la variable de entorno apuntando al Android SDK |
| Error de version de Gradle | Abrir Android Studio y dejar que sincronice el proyecto |
| `www` folder not found | Ejecutar `npm run build` antes de `cap sync` |
| SDK license not accepted | Ejecutar `sdkmanager --licenses` y aceptar todas |
| JDK version error | Asegurar que `JAVA_HOME` apunta a JDK 17 |
