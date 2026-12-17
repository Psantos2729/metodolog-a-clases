# Reglas del proyecto Metodología (metodolog-a-clases)

Plataforma personal para llevar las clases del colegio: lecciones, tareas, notas con meta,
flashcards, pizarra y bitácora. Hermana de Estudio-Labs y prep-olimpiadas.

## Reglas que no se rompen

1. **Ningún archivo de más de 250 líneas.** `npm run check-lines` lo verifica (también CI).
2. **Datos en Supabase, sitio en GitHub Pages.** Uso personal: el navegador escribe directo en
   las tablas y la RLS limita cada fila a `auth.uid()`. Toda tabla nueva lleva RLS, `grant`
   explícito a `authenticated` y su prueba en `supabase/tests/rls_*.sql`.
3. **Paleta Pizarra** (`src/ui/theme.css`): el amarillo solo marca la acción del momento.
4. **Todo en español** (interfaz, commits y documentación).
5. Programar con la skill ponytail.

## Comandos

- `npm run dev`: servidor local (sin `.env.local` solo se ve la pantalla de entrar)
- `npm run verify`: líneas + lint + tipos + pruebas
- `DATABASE_URL=... bash tools/test-db.sh`: migraciones + pruebas de RLS en un Postgres vacío

## Dónde está cada cosa

- `src/features/`: una carpeta por función (auth, home, subjects, …)
- `supabase/migrations/`: esquema; se corren a mano en el SQL Editor de Supabase
- `docs/setup.md`: crear el proyecto de Supabase, login con Google y publicar
