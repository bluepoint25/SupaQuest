import { createClient } from '@supabase/supabase-js'

// Claves públicas (publishable): seguras en el navegador, RLS protege los datos.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://qljywixgnynecjhachtm.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Ht1K8lKKmitPQx4JBTfQ8Q_J187duoZ'

export const supabase = createClient(url, key)
