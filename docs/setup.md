# Puesta en marcha

Se hace una sola vez. Unos 15 minutos.

## 1. Proyecto de Supabase

1. En [supabase.com](https://supabase.com) crea un proyecto nuevo (aparte del de Estudio-Labs).
2. SQL Editor → pega y corre `supabase/migrations/20261217000001_subjects.sql`.
   Cada migración nueva de un PR se corre igual, en orden.
3. Project Settings → API: copia la **Project URL** y la **anon key**.

Un proyecto gratis se pausa tras 7 días sin uso; con uso diario no pasa.

## 2. Login con Google

1. En [Google Cloud Console](https://console.cloud.google.com) → APIs y servicios →
   Credenciales → Crear ID de cliente de OAuth (aplicación web).
2. URI de redirección autorizado: `https://TU-PROYECTO.supabase.co/auth/v1/callback`.
3. Pantalla de consentimiento: deja la app en modo **Prueba** y agrégate como usuario de prueba.
   Como es solo para ti, no hace falta publicarla ni página de privacidad.
4. En Supabase → Authentication → Providers → Google: pega el ID y el secreto.
5. Authentication → URL Configuration: **Site URL** = `https://psantos2729.github.io/metodolog-a-clases/`
   y agrega `http://localhost:5173/` en Redirect URLs para probar en tu compu.

## 3. GitHub

1. Settings → Pages → Source = **GitHub Actions**.
2. Settings → Secrets and variables → Actions: crea `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Al fusionar a `main` se publica en `https://psantos2729.github.io/metodolog-a-clases/`.

## 4. Moodle por enlace (función `moodle-ics`)

El navegador no puede leer el calendario de Moodle directo (CORS), así que una función de Supabase lo trae.
Solo lee tu propio enlace (usa tu sesión) y solo acepta enlaces `…/calendar/export_execute.php?…`.

1. Supabase → Edge Functions → **Deploy a new function** → **Via Editor**.
2. Nombre: `moodle-ics`. Borra el ejemplo y pega todo `supabase/functions/moodle-ics/index.ts`. **Deploy**.
3. En la app: Ajustes → Moodle → pega el enlace del calendario → **Guardar y actualizar**.

Sin la función igual puedes importar el archivo `.ics` o pegar su texto en Ajustes.

## En tu compu

Copia `.env.example` como `.env.local`, llena los dos valores y corre `npm install` y `npm run dev`.
