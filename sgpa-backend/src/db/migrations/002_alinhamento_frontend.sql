-- Alinhamento de schema com os campos que o frontend ja usa (types/index.ts).
-- Migracao aditiva: preserva todos os dados ja existentes.

-- perfis: matricula, semestre e links sociais (ja existiam na UI do
-- frontend, mas nao tinham coluna correspondente no banco).
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS matricula VARCHAR(50);
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS semestre INTEGER;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS linkedin_url VARCHAR(255);
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS github_url VARCHAR(255);

-- projetos: links adicionais que o frontend ja exibe (alem do campo
-- generico "link").
ALTER TABLE projetos ADD COLUMN IF NOT EXISTS github_url VARCHAR(255);
ALTER TABLE projetos ADD COLUMN IF NOT EXISTS image_url VARCHAR(255);

-- cursos: descricao (o frontend ja tem esse campo na UI).
ALTER TABLE cursos ADD COLUMN IF NOT EXISTS descricao TEXT;

-- certificados: codigo de validacao e nome do arquivo anexado.
ALTER TABLE certificados ADD COLUMN IF NOT EXISTS codigo VARCHAR(100);
ALTER TABLE certificados ADD COLUMN IF NOT EXISTS nome_arquivo VARCHAR(255);

-- habilidades: categoria (linguagem/framework/ferramenta/banco-de-dados/outro).
ALTER TABLE habilidades ADD COLUMN IF NOT EXISTS categoria VARCHAR(30);
