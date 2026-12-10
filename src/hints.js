// Pistas de Supi: orientan sin regalar la respuesta. Clave: id de unidad, índice = pregunta.
export const HINTS = {
  db: [
    'Es la base de datos open source relacional más avanzada… su mascota es un elefante 🐘',
    'En SQL, para leer datos escribes SELECT * FROM… ¡el método se llama igual!',
    'En SQL se escribe INSERT INTO… el método de supabase-js copia esa palabra.',
    'Es la abreviatura de "equal" (igual) en inglés.',
    'Supabase genera algo que puedes llamar por HTTP apenas creas la tabla, sin escribir backend.',
  ],
  auth: [
    'Piensa en "registrarse" en inglés: sign ___ 📝',
    'En v2 el nombre dice exactamente con qué te autenticas: sign in with… 🔑',
    'Los usuarios viven en un esquema que se llama igual que el producto de login.',
    'Es lo contrario de iniciar sesión. El usuario no desaparece.',
    'Primero necesitas dónde guardar el perfil, y el trigger debe existir ANTES de que alguien se registre.',
  ],
  rls: [
    'RLS significa "___ Level Security". Piensa en filas de una tabla.',
    'RLS funciona como "denegar por defecto" 🚫',
    'Es una función del esquema auth que devuelve el id (uid) del usuario logueado.',
    'Una de esas claves tiene "superpoderes" y se salta todas las políticas 🦸',
    'La clave pública no protege nada sola: lo que protege son las reglas por fila.',
  ],
  storage: [
    'En S3 y en Supabase se llaman igual: como un balde 🪣',
    'En inglés, "subir un archivo" es to ___ a file.',
    'Busca la opción que diga "público" y "url" a la vez.',
    'Es un enlace "firmado" que caduca ⏳',
    'Storage guarda metadatos en Postgres, en la tabla storage.objects…',
  ],
  realtime: [
    'El nombre combina la base de datos + "cambios" en inglés.',
    'Realtime solo escucha las tablas que están en una "publicación" de Postgres.',
    'Es la palabra en inglés para "presencia" 👀',
    'Es como un altavoz que transmite a todos: to broad___',
    'Tabla → publicación → suscripción → actualizar pantalla.',
  ],
  edge: [
    'Lo creó el mismo autor de Node.js; su nombre es un anagrama de "node" 🦕',
    'Es la misma palabra que usarías para "desplegar" en inglés 🚀',
    'En inglés, "invocar" una función.',
    'Piensa en qué NO puede vivir en el navegador porque cualquiera lo vería.',
    'La CLI tiene un comando para "secretos" 🤫',
  ],
  vercel: [
    'Vercel está atento a tu rama principal de GitHub…',
    'Cada PR obtiene su propio entorno de "vista previa" 👀',
    'Usa el mismo nombre que la herramienta de build que estamos usando ⚡',
    'Es la abreviatura de "production".',
    'Primero el código tiene que estar en GitHub, y las variables van antes del deploy.',
  ],
  combo: [
    'Auth necesita saber a qué URLs puede devolver al usuario después del login.',
    'Te ahorra copiar y pegar algo entre los dos dashboards…',
    'En el navegador todo es visible: elige la clave que está hecha para ser pública.',
    'Mira el nombre de la primera variable y sigue el mismo patrón VITE_SUPABASE_…',
    'Base de datos primero, seguridad después, interfaz y al final publicar.',
  ],
}

const CHEERS = [
  '¡Eso! Eres un crack 🔥',
  '¡Perfecto! Ya hablas Supabase 💚',
  '¡Bien ahí! Sigue así ⚡',
  '¡Correcto! Así se hace 🙌',
  '¡Wena! Vas volando 🚀',
]
const COMFORT = [
  'No pasa nada, así se aprende. Lee la explicación 👇',
  '¡Casi! La próxima la sacas 💪',
  'Errar es parte del juego. ¡Vamos que se puede!',
]
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export { CHEERS, COMFORT }
