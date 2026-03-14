-- ============================================
-- 1. TABLA USUARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol_contenido VARCHAR(20) NOT NULL DEFAULT 'lector' 
        CHECK (rol_contenido IN ('lector', 'autor', 'editor', 'admin')),
    avatar_url TEXT,
    bio TEXT,
    sitio_web VARCHAR(255),
    ubicacion VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP WITH TIME ZONE,
    activo BOOLEAN DEFAULT TRUE,
    CONSTRAINT email_valido CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios(rol_contenido);

-- ============================================
-- 2. TABLA ARTICULOS
-- ============================================
CREATE TABLE IF NOT EXISTS articulos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    contenido_json JSONB NOT NULL,
    contenido_html TEXT,
    extracto VARCHAR(300),
    imagen_portada TEXT,
    imagenes_galeria TEXT[],
    estado VARCHAR(20) NOT NULL DEFAULT 'borrador' 
        CHECK (estado IN ('borrador', 'revision', 'publicado', 'archivado')),
    autor_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    vistas INTEGER DEFAULT 0,
    tiempo_lectura INTEGER,
    publicado_en TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    meta_titulo VARCHAR(60),
    meta_descripcion VARCHAR(160)
);

CREATE INDEX IF NOT EXISTS idx_articulos_autor ON articulos(autor_id);
CREATE INDEX IF NOT EXISTS idx_articulos_estado ON articulos(estado);
CREATE INDEX IF NOT EXISTS idx_articulos_slug ON articulos(slug);

-- ============================================
-- VALIDACION DE PUBLICACION (Trigger)
-- ============================================
-- Esta funcion reemplaza el CONSTRAINT que no funcionaba
CREATE OR REPLACE FUNCTION check_autor_puede_publicar()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado = 'publicado' THEN
        IF NOT EXISTS (
            SELECT 1 FROM usuarios 
            WHERE id = NEW.autor_id 
            AND rol_contenido IN ('autor', 'editor', 'admin')
        ) THEN
            RAISE EXCEPTION 'El autor no tiene permisos suficientes para publicar este articulo.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_autor_publicar ON articulos;
CREATE TRIGGER trg_check_autor_publicar
BEFORE INSERT OR UPDATE ON articulos
FOR EACH ROW EXECUTE FUNCTION check_autor_puede_publicar();

-- ============================================
-- 3. TABLA COMENTARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS comentarios (
    id SERIAL PRIMARY KEY,
    contenido TEXT NOT NULL,
    articulo_id INTEGER NOT NULL REFERENCES articulos(id) ON DELETE CASCADE,
    autor_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    comentario_padre_id INTEGER REFERENCES comentarios(id) ON DELETE CASCADE,
    estado VARCHAR(20) DEFAULT 'pendiente' 
        CHECK (estado IN ('pendiente', 'aprobado', 'oculto', 'reportado')),
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT no_auto_respuesta CHECK (id != comentario_padre_id)
);

CREATE INDEX IF NOT EXISTS idx_comentarios_articulo ON comentarios(articulo_id);

-- ============================================
-- 4. TABLA TAGS
-- ============================================
CREATE TABLE IF NOT EXISTS tags (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(200),
    color VARCHAR(7) DEFAULT '#3B82F6',
    icono VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT slug_formato CHECK (slug ~* '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

-- ============================================
-- 5. TABLA ARTICULO_TAGS (Intermedia)
-- ============================================
CREATE TABLE IF NOT EXISTS articulo_tags (
    articulo_id INTEGER REFERENCES articulos(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (articulo_id, tag_id)
);

-- ============================================
-- OTRAS TABLAS (Likes, Historial, Notificaciones)
-- ============================================
CREATE TABLE IF NOT EXISTS likes_articulo (
    articulo_id INTEGER REFERENCES articulos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (articulo_id, usuario_id)
);

CREATE TABLE IF NOT EXISTS historial_articulos (
    id SERIAL PRIMARY KEY,
    articulo_id INTEGER REFERENCES articulos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    titulo_anterior VARCHAR(200),
    contenido_anterior JSONB,
    estado_anterior VARCHAR(20),
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notificaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL,
    mensaje TEXT NOT NULL,
    referencia_id INTEGER,
    leida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
