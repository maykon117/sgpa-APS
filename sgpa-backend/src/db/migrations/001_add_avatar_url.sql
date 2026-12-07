-- RF19 — foto de perfil do aluno.
-- Migracao aditiva: preserva todos os dados ja existentes na tabela.
-- Guardamos a foto como texto (Data URL em base64 ou uma URL), pois nao
-- ha, por enquanto, um servico de armazenamento de arquivos configurado
-- no backend (ver README para observacoes sobre isso).
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS avatar_url TEXT;
