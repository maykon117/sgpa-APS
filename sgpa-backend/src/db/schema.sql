-- SGPA - Schema PostgreSQL


CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'papel_usuario') THEN
        CREATE TYPE papel_usuario AS ENUM ('aluno', 'professor', 'administrador', 'coordenacao');
    END IF;
END
$$;

-- ============ US01 / US02 / US08: Usuarios e autenticacao ============
CREATE TABLE IF NOT EXISTS usuarios (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome          VARCHAR(150) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    senha_hash    VARCHAR(255) NOT NULL,
    papel         papel_usuario NOT NULL DEFAULT 'aluno',
    ativo         BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Perfil academico e profissional ============
CREATE TABLE IF NOT EXISTS perfis (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id    UUID NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    curso         VARCHAR(150),
    instituicao   VARCHAR(150),
    biografia     TEXT,
    telefone      VARCHAR(30),
    cidade        VARCHAR(100),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Experiencias profissionais e academicas ============
CREATE TABLE IF NOT EXISTS experiencias (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    instituicao   VARCHAR(150) NOT NULL,
    cargo         VARCHAR(150) NOT NULL,
    tipo          VARCHAR(30) NOT NULL DEFAULT 'profissional', -- 'profissional' | 'academica'
    data_inicio   DATE NOT NULL,
    data_fim      DATE,
    descricao     TEXT,
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Projetos ============
CREATE TABLE IF NOT EXISTS projetos (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome          VARCHAR(150) NOT NULL,
    descricao     TEXT,
    tecnologias   VARCHAR(255),
    data_inicio   DATE,
    data_fim      DATE,
    link          VARCHAR(255),
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Cursos ============
CREATE TABLE IF NOT EXISTS cursos (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome          VARCHAR(150) NOT NULL,
    instituicao   VARCHAR(150) NOT NULL,
    carga_horaria INTEGER,
    data_inicio   DATE,
    data_fim      DATE,
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Certificados ============
CREATE TABLE IF NOT EXISTS certificados (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome            VARCHAR(150) NOT NULL,
    instituicao     VARCHAR(150) NOT NULL,
    data_emissao    DATE,
    carga_horaria   INTEGER,
    url_comprovante VARCHAR(255),
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ US03: Habilidades ============
CREATE TABLE IF NOT EXISTS habilidades (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome          VARCHAR(100) NOT NULL,
    nivel         VARCHAR(30), -- ex.: 'basico' | 'intermediario' | 'avancado'
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (usuario_id, nome)
);

-- Indices para pesquisa (US05: consulta/pesquisa)
CREATE INDEX IF NOT EXISTS idx_usuarios_nome ON usuarios (nome);
CREATE INDEX IF NOT EXISTS idx_perfis_curso ON perfis (curso);
CREATE INDEX IF NOT EXISTS idx_habilidades_nome ON habilidades (nome);
CREATE INDEX IF NOT EXISTS idx_experiencias_usuario ON experiencias (usuario_id);
CREATE INDEX IF NOT EXISTS idx_projetos_usuario ON projetos (usuario_id);
