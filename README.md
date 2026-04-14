# consulta-padron

Web para consultar por DNI dónde votar (escuela, dirección, mesa). Lee datos de una **Google Sheet pública** con **Google Sheets API v4** y **API Key** (sin backend propio).

## Requisitos

- Node 18+
- Cuenta Google (para la hoja y Cloud Console)
- Registro **npm oficial** en este proyecto: ya está fijado en `.npmrc` (`registry.npmjs.org`). Tu `~/.npmrc` global puede seguir apuntando a otro registro de trabajo.

## 1. Hoja de cálculo

1. Crear una hoja en Google Sheets.
2. Nombrar una pestaña **`Datos`** (el código lee el rango `Datos!A:D`).
3. Primera fila (encabezados):

   | dni | escuela | direccion | mesa |

4. Filas de ejemplo:

   - `12345678` | Escuela Técnica N°1 | Av. Siempreviva 742 | A
   - `87654321` | Escuela Normal Superior | Calle Falsa 123 | B
   - `11223344` | Instituto Privado San José | Belgrano 456 | C

5. **Compartir**: “Cualquiera con el enlace” como **Lector** (o hoja pública).
6. **SHEET_ID**: en la URL `https://docs.google.com/spreadsheets/d/`**`SHEET_ID`**`/edit`.

## 2. Google Cloud: API Key

1. [Google Cloud Console](https://console.cloud.google.com/) → proyecto (o crear uno).
2. **APIs y servicios** → **Biblioteca** → activar **Google Sheets API**.
3. **Credenciales** → **Crear credenciales** → **Clave de API**.
4. Restringir la clave:
   - **Restricciones de aplicación** → **Referentes HTTP**:
     - `http://localhost:*/*`
     - `https://*.vercel.app/*`
     - (Opcional) tu dominio propio.
   - **Restricciones de API** → limitar a **Google Sheets API**.

## 3. Variables de entorno locales

```bash
cp .env.example .env
# Editar .env y pegar VITE_SHEET_ID y VITE_GOOGLE_API_KEY
```

## 4. Instalar y desarrollar

```bash
npm install
npm run dev
```

Abrir la URL que muestra Vite (p. ej. `http://localhost:5173`).

## 5. Build

```bash
npm run build
npm run preview   # opcional: probar el build estático
```

## 6. Git (identidad solo en este repo)

Este repositorio usa **usuario local** `Vallejord` (no la cuenta global de trabajo). Comprobar:

```bash
git config --local user.name
git config --local user.email
```

## 7. Vercel (desde GitHub)

1. Subir el repo a GitHub.
2. [Vercel](https://vercel.com) → **Add New Project** → importar el repo.
3. **Environment Variables**:
   - `VITE_SHEET_ID` = mismo valor que en `.env`
   - `VITE_GOOGLE_API_KEY` = tu API Key
4. Deploy. Añadir en restricciones de la API Key el origen `https://tu-proyecto.vercel.app/*` si hace falta (el comodín `*.vercel.app` suele alcanzar).

## Plan de prueba rápido

1. `.env` con ID y key válidos → `npm run dev` → debe cargar “Cargando padrón…” y luego el formulario sin error rojo.
2. Buscar `12345678` → tarjeta con Escuela Técnica N°1.
3. Buscar `00000000` → mensaje de DNI no registrado.
4. DevTools → red → una sola petición a `sheets.googleapis.com` al cargar la página (no al cada búsqueda).

## Licencia

Uso interno del sindicato / proyecto personal.
