-- ============================================================================
-- ATempo Catalog & Admin Inventory — Supabase PostgreSQL Schema + RLS + Storage
-- Ejecutar completo en: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabla de Administradores Autorizados (vinculados a auth.users)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Solo el propio usuario autenticado puede consultar si su UUID está autorizado como admin.
-- Ningún usuario público ni cliente web puede insertar, modificar o borrar administradores.
DROP POLICY IF EXISTS "Admins can view own admin record" ON public.admin_users;
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2. Tabla Principal de Inventario y Catálogo de Relojes
CREATE TABLE IF NOT EXISTS public.watches (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  brand TEXT NOT NULL CHECK (char_length(brand) BETWEEN 1 AND 40),
  model_code TEXT NOT NULL CHECK (char_length(model_code) BETWEEN 1 AND 30),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 80),
  movement TEXT NOT NULL CHECK (movement IN ('Cuarzo', 'Automático')),
  movement_detail TEXT NOT NULL DEFAULT 'Cuarzo de alta precisión',
  material TEXT NOT NULL DEFAULT 'Caja y brazalete de Acero Inoxidable',
  strap_types TEXT[] NOT NULL DEFAULT ARRAY['Acero Inoxidable']::TEXT[],
  water_resistance TEXT NOT NULL DEFAULT '3 ATM (Salpicaduras y lluvia ligera)',
  details TEXT NOT NULL DEFAULT '',
  highlights TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  has_hardlex BOOLEAN NOT NULL DEFAULT false,
  has_luminous BOOLEAN NOT NULL DEFAULT true,
  featured_automatic BOOLEAN NOT NULL DEFAULT false,
  price_usd NUMERIC(10, 2) CHECK (price_usd IS NULL OR price_usd >= 0),
  stock INTEGER NOT NULL DEFAULT 5 CHECK (stock >= 0 AND stock <= 9999),
  main_image TEXT NOT NULL,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 1000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.watches ENABLE ROW LEVEL SECURITY;

-- Trigger para actualizar updated_at automáticamente en cada cambio
CREATE OR REPLACE FUNCTION public.set_watches_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_watches_updated_at ON public.watches;
CREATE TRIGGER trg_watches_updated_at
  BEFORE UPDATE ON public.watches
  FOR EACH ROW
  EXECUTE FUNCTION public.set_watches_updated_at();

-- Políticas de Seguridad por Fila (RLS) para public.watches:
-- Lectura pública para que todos los visitantes vean el catálogo y disponibilidad real
DROP POLICY IF EXISTS "Public catalog can read watches" ON public.watches;
CREATE POLICY "Public catalog can read watches"
  ON public.watches
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Escritura restringida estrictamente a administradores verificados en admin_users
DROP POLICY IF EXISTS "Only admins can insert watches" ON public.watches;
CREATE POLICY "Only admins can insert watches"
  ON public.watches
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Only admins can update watches" ON public.watches;
CREATE POLICY "Only admins can update watches"
  ON public.watches
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Only admins can delete watches" ON public.watches;
CREATE POLICY "Only admins can delete watches"
  ON public.watches
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

-- 3. Bucket Público de Storage para Fotos Subidas desde el Panel Admin
INSERT INTO storage.buckets (id, name, public)
VALUES ('watch-images', 'watch-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view watch images" ON storage.objects;
CREATE POLICY "Public can view watch images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'watch-images');

DROP POLICY IF EXISTS "Admins can upload watch images" ON storage.objects;
CREATE POLICY "Admins can upload watch images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'watch-images'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can update watch images" ON storage.objects;
CREATE POLICY "Admins can update watch images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'watch-images'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can delete watch images" ON storage.objects;
CREATE POLICY "Admins can delete watch images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'watch-images'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- 4. PASO FINAL OBLIGATORIO (Después de crear tu usuario en Authentication -> Users):
-- Reemplaza 'tu-correo-admin@ejemplo.com' por el correo real que creaste y ejecútalo:
--
-- INSERT INTO public.admin_users (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'tu-correo-admin@ejemplo.com'
-- ON CONFLICT (user_id) DO NOTHING;
-- ============================================================================
