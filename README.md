# Bloc Notas AI 🚀

Una aplicación moderna de gestión de notas potenciada por Inteligencia Artificial. Diseñada para capturar ideas rápidas, organizar el día a día y optimizar el flujo de trabajo mediante herramientas inteligentes de procesamiento de texto.

## ✨ Características Principales

- **Gestión Integral de Notas:** Crea, edita y organiza tus recordatorios y tareas con una interfaz minimalista y fluida.
- **Resumen con IA:** Genera resúmenes concisos de notas extensas con un solo clic.
- **Reescritura de Estilo:** Transforma tus borradores a un tono más formal, profesional o directo según lo necesites.
- **Extracción de Tareas:** Identifica automáticamente puntos accionables y tareas (TODOs) dentro de tus textos.
- **Diseño Minimalista:** Fondo interactivo de "papel punteado" para una experiencia de escritura sin distracciones.

## 🛠️ Tecnologías Utilizadas

- **Frontend:** [Next.js 14](https://nextjs.org/) (React), TypeScript, CSS Vanilla.
- **Backend:** [FastAPI](https://fastapi.tiangolo.com/) (Python), Uvicorn.
- **IA:** Integración con OpenAI API (con modo Mock disponible para desarrollo local).

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <tu-url-del-repositorio>
cd "Bloc Notas AI"
```

### 2. Configurar el Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```
*Edita el archivo `.env` para incluir tu `OPENAI_API_KEY` si deseas usar la IA real.*

### 3. Configurar el Frontend
```bash
cd ../frontend
npm install
```

## 💻 Uso en Desarrollo

Para ejecutar el proyecto localmente, abre dos terminales:

**Terminal 1 (Backend):**
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

Desarrollado con enfoque en simplicidad y potencia. 📝✨
