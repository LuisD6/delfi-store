# Delfi Store iOS 26 (SwiftUI Nativo + Liquid Glass)

App nativa para iPhone compilada con **Xcode 26** y **iOS 26 SDK** usando APIs nativas de **Liquid Glass** (`.glassEffect`, `GlassEffectContainer`, `.buttonStyle(.glass)`, `.buttonStyle(.glassProminent)`, `.tabBarMinimizeBehavior(.onScrollDown)` y `Tab(role: .search)`), conectada directamente en producción a **`https://delfi-store-nine.vercel.app`**.

## Cómo abrir e instalar en tu iPhone desde tu MacBook (5 pasos)

1. Copia o abre la carpeta **`DelfiStoreiOS`** desde **OneDrive → Semestre 9 → Verificación y Validación → UNIDAD 6 → DelfiStoreiOS** (o descomprime `DelfiStoreiOS-Xcode26.zip`) en tu MacBook.
2. Haz doble clic en **`DelfiStoreiOS.xcodeproj`** para abrirlo en **Xcode 26**.
3. En el panel izquierdo selecciona el proyecto **`DelfiStoreiOS`** → pestaña **Signing & Capabilities**:
   - Marca **Automatically manage signing**.
   - En **Team** elige tu **Apple ID** (Personal Team funciona gratis).
   - Si marca duplicado el Bundle ID, cambia `com.tiendaortiz.delfistore.ios` a algo único como `com.casarez.delfistore.ios`.
4. Conecta tu iPhone por cable (con **Modo Desarrollador** activado en *Ajustes → Privacidad y seguridad → Modo desarrollador*) o selecciona un Simulador **iPhone 17 Pro Max (iOS 26)**.
5. Presiona **Run (▶ / `Cmd + R`)**. ¡Listo!
