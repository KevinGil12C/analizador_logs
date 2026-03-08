# 🌀 V.O.R.T.E.X. - Tactical Security Analyzer

[![Version](https://img.shields.io/badge/version-3.1.0-blue.svg)](https://github.com/KevinGil12C/analizador_logs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python](https://img.shields.io/badge/Python-3.8%2B-blue)](https://www.python.org/)

**V.O.R.T.E.X. (Visual Operations & Risks Tactical Examination eXecutive)** es un analizador de seguridad avanzado diseñado para **Kevscl Networks**. Transforma crípticos archivos de registro (`.log`) en una experiencia visual inmersiva con análisis heurístico en tiempo real, inteligencia artificial generativa y un centro multimedia integrado.

---

## ✨ Características Principales

- **🧠 Cerebro IA Generativo**: Utiliza modelos de lenguaje (LLM) integrados para redactar informes ejecutivos y opiniones tácticas sobre amenazas detectadas.
- **🛡️ Detección de Amenazas Heurística**: Identifica vectores de ataque como Inyección SQL, XSS, Path Traversal y ataques masivos mediante Machine Learning (Isolation Forest).
- **📟 HUD Cyberpunk Inmersivo**: Interfaz basada en Glassmorphism con animaciones dinámicas, efectos CRT y reporte de voz sintética.
- **🎵 Media Center Satelital**: Buscador de YouTube integrado para reproducción de audio/música mientras se realizan las auditorías.
- **⚡ Autonomía Total**: Sistema "manos libres" con bypass de autoplay: V.O.R.T.E.X. te saluda y activa sistemas al instante de abrir la aplicación.

---

## 🛠️ Tecnologías Utilizadas

- **Backend**: Python 3.9+ con [Eel](https://github.com/python-eel/Eel) (GUI Bridge).
- **IA/ML**: `Transformers` (Qwen 0.5B Chat), `Scikit-learn` (Anomalías), `NumPy`.
- **Frontend**: HTML5, CSS3 (Vanilla + Tailwind), JavaScript (ES6+).
- **Gráficos**: Chart.js.
- **Audio**: YouTube IFrame API & Web Speech API.

---

## 🚀 Requisitos e Instalación

### Requisitos Previos
- Python 3.8 o superior instalado en el sistema.
- Navegador basado en Chromium (Google Chrome, Microsoft Edge, Brave) para la mejor experiencia visual y de flags.

### Instalación Rápida

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/KevinGil12C/analizador_logs.git
   cd analizador_logs
   ```

2. **Crear y activar entorno virtual**:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\activate
   ```

3. **Instalar dependencias**:
   ```bash
   pip install eel transformers torch numpy scikit-learn
   ```
   > **Nota**: La primera vez que inicies el sistema, se descargará el modelo de IA (~400MB).

---

## 🎮 Modo de Uso

1. **Lanzar el Sistema**:
   Ejecuta el archivo principal:
   ```bash
   python main.py
   ```
2. **Secuencia de Arranque**:
   V.O.R.T.E.X. iniciará automáticamente. No necesitas hacer clic; el bypass de audio cargará la música de fondo y el saludo de bienvenida de inmediato.
3. **Análisis de Logs**:
   - Arrastra un archivo `.log` (formato estándar de servidor o honeypot) al panel central.
   - V.O.R.T.E.X. procesará los datos, identificará IPs hostiles y generará un informe visual y por voz.
4. **Media Center**:
   - Escribe el nombre de una canción en el panel inferior derecho.
   - Presiona **BUSCAR**, elige un resultado y dale a **PLAY**.

---

## 📁 Estructura del Proyecto

- `main.py`: Núcleo lógico en Python y exposición de funciones Eel.
- `web/`: Archivos del frontend (HTML, CSS, JS).
- `security_audit.log`: Archivo de ejemplo para pruebas de análisis.
- `.gitignore`: Configuración para evitar subir binarios pesados o entornos virtuales.

---

## ⚖️ Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

**Autor**: [Kevscl](https://github.com/KevinGil12C)  
**V.O.R.T.E.X. ACTIVE // PROTECTING THE CORE**
