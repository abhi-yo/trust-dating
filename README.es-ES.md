

# Asistente Inteligente de Citas

Una aplicación de escritorio de código abierto que proporciona asistencia de conversaciones impulsada por IA para citas en línea. La aplicación se ejecuta completamente de forma local en tu máquina; solo necesitas proporcionar tu propia clave de API de IA.

## Características

### Generación Inteligente de Respuestas

- Sugerencias de respuestas impulsadas por IA para conversaciones de citas
- Detección automática del portapapeles al copiar mensajes
- Análisis manual con el atajo Cmd+Shift+C
- Historial de conversaciones recientes (últimas 3 analizadas)
- Copiar respuestas con un clic con retroalimentación visual

### Herramientas de Análisis de Conversación

- **Analizador de Intereses**: Extrae intereses y pasatiempos compartidos de las conversaciones
- **Calidad de Conversación**: Analiza niveles de participación, tono y estado de salud de la conversación
- **Detección de Catfish**: Análisis impulsado por IA para identificar perfiles falsos potenciales y comportamientos sospechosos

### Soporte para Proveedores de IA

- **Google Gemini** (recomendado)
- **OpenAI** (GPT-3.5/GPT-4)
- **Anthropic** (Claude)
- **OpenRouter** (múltiples modelos)
- **Endpoints de API personalizados**

### Integración de Escritorio

- Monitoreo del portapapeles en tiempo real
- Integración con la bandeja del sistema con acceso rápido
- Atajos de teclado globales (Cmd/Ctrl + Shift + O para alternar la superposición)
- Opacidad de ventana ajustable
- Inicio automático con el arranque del sistema
- Notificaciones nativas del escritorio

## Requisitos Previos

- **Node.js** (v18 o superior)
- **npm** (viene con Node.js)
- **Clave de API de IA** de uno de los proveedores compatibles
- **macOS o Windows** (aplicación de escritorio multiplataforma)

## Inicio Rápido

1. **Clonar el repositorio**

   ```bash
   git clone https://github.com/abhi-yo/trust-dating.git
   cd trust-dating
   ```

2. **Instalar dependencias**

   ```bash
   npm install
   ```

3. **Iniciar la aplicación**

   ```bash
   npm start
   ```

4. **Configurar tu proveedor de IA**
   - En la primera ejecución, se te pedirá que configures tu clave de API de IA
   - Elige entre los proveedores compatibles (Gemini, OpenAI, Anthropic, OpenRouter o personalizado)
   - Ingresa tu clave de API y comienza a usar la aplicación

## Desarrollo

### Ejecutar en Modo de Desarrollo

```bash
# Iniciar servidor de desarrollo con recarga en caliente
npm run dev
```

### Compilar la Aplicación

```bash
# Compilar TypeScript y el renderer
npm run build

# Compilar para la plataforma actual
npm run make

# Compilaciones específicas por plataforma
npm run make:mac-arm64  # macOS Apple Silicon
npm run make:mac-x64    # macOS Intel
npm run make:win-x64    # Windows de 64 bits
```

### Scripts Disponibles

- `npm start` - Iniciar la aplicación de producción
- `npm run dev` - Modo de desarrollo con recarga en caliente
- `npm run build` - Compilar todos los componentes
- `npm run make` - Crear paquetes distribuibles para la plataforma actual

## Uso

### Atajos de Teclado

- **`Cmd/Ctrl + Shift + O`** - Alternar visibilidad de la superposición
- **`Cmd/Ctrl + Shift + C`** - Verificación manual del portapapeles para respuestas inteligentes

### Características Principales

#### Generación Inteligente de Respuestas

1. Copia cualquier mensaje de citas a tu portapapeles
2. La aplicación detecta automáticamente el contenido de la conversación
3. Obtén sugerencias de respuestas impulsadas por IA al instante
4. Haz clic para copiar la respuesta que deseas usar
5. Consulta el historial de conversaciones recientes (últimas 3 analizadas)

#### Análisis de Conversación

- **Analizador de Intereses**: Extrae intereses y temas de conversación
- **Calidad de Conversación**: Obtén métricas detalladas de salud y participación de la conversación
- **Detección de Catfish**: Analiza perfiles y conversaciones en busca de patrones sospechosos

### Navegación

La aplicación tiene una interfaz limpia y minimalista con estas secciones principales:

- **Respuesta Inteligente** - Función principal de generación de respuestas IA
- **Analizador de Intereses** - Extrae intereses de las conversaciones
- **Detección de Catfish** - Analiza perfiles y conversaciones sospechosas
- **Calidad de Conversación** - Métricas detalladas de salud de la conversación
- **Configuración** - Configura el proveedor de IA, claves de API y preferencias de la aplicación

## Arquitectura

### Estructura de la Aplicación

```
trust-dating/
├── main.ts                 # Proceso principal de Electron
├── preload.ts             # Puente IPC seguro
├── src/
│   ├── ai/                # Cliente IA universal (soporte multi-proveedor)
│   ├── analysis/          # Motores de análisis de conversaciones
│   ├── config/            # Gestión de claves de API
│   ├── safety/            # Herramientas de seguridad y verificación
│   └── utils/             # Funciones de utilidad
└── renderer/              # Frontend Next.js
    ├── components/        # Componentes de interfaz de usuario React
    ├── pages/            # Páginas de la aplicación
    └── types/            # Definiciones de TypeScript
```

### Componentes Clave

- **Proceso Principal** (`main.ts`) - Lógica central de la aplicación Electron e integración de escritorio
- **Script Preload** (`preload.ts`) - Puente de comunicación seguro entre el proceso principal y el renderer
- **IA Universal** (`src/ai/`) - Cliente de IA multi-proveedor (Gemini, OpenAI, Anthropic, etc.)
- **Motor de Análisis** (`src/analysis/`) - Análisis de conversaciones y funciones de inteligencia
- **Motor de Seguridad** (`src/safety/`) - Verificación de perfiles y análisis de seguridad
- **Interfaz de Usuario React** (`renderer/`) - Interfaz de usuario moderna basada en Next.js

### Cómo Funciona

1. **Detección de Entrada** - Monitorea el portapapeles en busca de mensajes de citas o entrada de texto manual
2. **Procesamiento IA** - Enruta las solicitudes a tu proveedor de IA configurado
3. **Análisis** - Procesa las conversaciones a través de varios motores de análisis
4. **Visualización de Resultados** - Muestra sugerencias e información en la interfaz de usuario React
5. **Almacenamiento Local** - Mantiene el historial reciente de forma local (solo las últimas 3 conversaciones)

## Tecnología

### Marco de Trabajo Principal

- **Electron 25+** - Marco de trabajo para aplicaciones de escritorio multiplataforma
- **Next.js 14** - Marco de trabajo de React con exportación estática para compatibilidad con file://
- **React 18** - Interfaz de usuario moderna con hooks e iconos de Lucide React
- **TypeScript 5** - Desarrollo con seguridad de tipos en todo el proyecto

### Integración de IA

- **Cliente IA Universal** - Interfaz única para múltiples proveedores de IA
- **Google Gemini** - Rápido y rentable (recomendado)
- **OpenAI** - Soporte para GPT-3.5 y GPT-4
- **Anthropic Claude** - Capacidades avanzadas de razonamiento
- **OpenRouter** - Acceso a múltiples modelos a través de una sola API
- **Endpoints Personalizados** - API autoalojadas u otras compatibles

### Características de Escritorio

- **Monitoreo del Portapapeles** - Detección automática de conversaciones
- **Atajos Globales** - Atajos de teclado a nivel de sistema
- **Bandeja del Sistema** - Operación en segundo plano con acceso rápido
- **Inicio Automático** - Iniciar con el sistema operativo
- **Opacidad de Ventana** - Transparencia ajustable
- **Notificaciones Nativas** - Alertas y retroalimentación del escritorio

### Desarrollo y Compilación

- **npm** - Gestor de paquetes estándar de Node.js
- **Electron Forge** - Kit de herramientas para compilar, empaquetar y publicar
- **Multiplataforma** - Soporte para macOS (Intel/Apple Silicon) y Windows
- **Lanzamientos de GitHub** - Publicación automatizada CI/CD

## Configuración

### Configuración del Proveedor de IA

La aplicación admite múltiples proveedores de IA. Lo configurarás durante la primera ejecución:

1. **Google Gemini** (Recomendado) - Mejor equilibrio entre costo y rendimiento
2. **OpenAI** - Acceso a modelos GPT-3.5 y GPT-4
3. **Anthropic** - Modelos Claude para razonamiento avanzado
4. **OpenRouter** - Múltiples modelos a través de una sola API
5. **Endpoints Personalizados** - API autoalojadas u otras compatibles

### Configuración de la Aplicación

Todos los ajustes se gestionan a través del panel de Configuración en la aplicación:

- **Proveedor de IA** - Elige y configura tu proveedor preferido
- **Clave de API** - Almacenada de forma segura de manera local en tu máquina
- **Selección de Modelo** - Elige modelos específicos cuando sea compatible
- **Opacidad de Ventana** - Ajusta la transparencia (20-100%)
- **Inicio Automático** - Iniciar la aplicación al arrancar el sistema
- **Atajos de Teclado** - Teclas rápidas globales para acceso rápido

## Contribuir

1. Haz un fork del repositorio
2. Crea una rama de características (`git checkout -b feature/amazing-feature`)
3. Confirma tus cambios (`git commit -m 'Add amazing feature'`)
4. Envía a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## Licencia

Este proyecto está licenciado bajo la Licencia Pública General de GNU v3.0 (GPL-3.0). Consulta [LICENSE](LICENSE) para más detalles.

## Compilación y Lanzamiento

### Compilación Local

1. Instala las dependencias: `npm install`
2. Compila la aplicación: `npm run build`
3. Crea los instaladores:
   - macOS (Apple Silicon): `npm run make:mac-arm64`
   - macOS (Intel): `npm run make:mac-x64`
   - Windows x64: `npm run make:win-x64`

Los archivos de salida se crean en el directorio `out/`.

### Lanzamientos de GitHub

Los lanzamientos automatizados están disponibles a través de GitHub Actions:

1. Crea un Token de Acceso Personal de GitHub con permisos de escritura en el repositorio
2. Agrégalo como `GH_TOKEN` en los secretos del repositorio
3. Envía una etiqueta git (por ejemplo, `v1.0.0`) para desencadenar compilaciones para todas las plataformas
4. El flujo de trabajo crea un lanzamiento en borrador con instaladores para macOS y Windows

Publicación manual (desde tu máquina local):

```bash
export GH_TOKEN=your_github_token
npm run publish
```

## Privacidad y Seguridad

Esta aplicación está diseñada con la privacidad como principio fundamental:

- **Operación Totalmente Local** - Todo el procesamiento de datos ocurre en tu máquina
- **Sin Telemetría** - Sin analíticas, rastreo o recopilación de datos
- **Claves de API Almacenadas Localmente** - Las claves de tu proveedor de IA están encriptadas y almacenadas solo en tu dispositivo
- **Sin Activos Remotos** - Todas las fuentes y recursos están integrados en la aplicación
- **Uso Mínimo de Red** - Solo se conecta a tu proveedor de IA elegido cuando usas activamente las funciones
- **Historial Reciente** - El historial de conversaciones se guarda de forma local (solo los últimos 3 elementos)
- **Sin Sincronización en la Nube** - Tus datos nunca salen de tu máquina

## Descargar e Instalar

### Aplicaciones Precompiladas

Descarga la última versión para tu plataforma:

- **macOS**: [Descargar DMG](https://github.com/abhi-yo/trust-dating/releases/latest)
- **Windows**: [Descargar Instalador](https://github.com/abhi-yo/trust-dating/releases/latest)

### Nota de Instalación para macOS

macOS puede mostrar una advertencia de seguridad para aplicaciones sin firmar. Para instalar:

1. Haz clic derecho en la aplicación y selecciona "Abrir"
2. Haz clic en "Abrir" en el cuadro de diálogo de seguridad
3. Alternativamente, usa Terminal: `xattr -d com.apple.quarantine "/Applications/Smart Dating Assistant.app"`

Después del primer lanzamiento exitoso, la aplicación se ejecutará normalmente.

---

**Contribuciones Bienvenidas** - Proyecto de código abierto que acepta issues y pull requests.
