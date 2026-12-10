# ⚡ SupaQuest

Aprende **Supabase** y **Vercel** jugando, al estilo de las apps de idiomas: lecciones de 2 minutos, XP, vidas, rachas, medallas, certificados y un **Top Global en vivo**.

Construido en Supabase Builder Day Santiago (10 dic 2026).

## Qué usa de Supabase
- **Auth**: registro e inicio de sesión con email/contraseña; un trigger crea el perfil del jugador.
- **Database (Postgres + RLS)**: `profiles`, `completions`, `medals`. La XP solo se otorga en el servidor con la función `complete_lesson` (security definer), así nadie puede editar su XP desde el navegador.
- **Realtime**: el Top Global escucha `postgres_changes` sobre `profiles` y se reordena en vivo.

## Desarrollo
```bash
npm install
npm run dev
```
Variables opcionales: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
