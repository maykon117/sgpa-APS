import { Experience, Project, Skill } from '@/types';

/**
 * Gera sugestões de perfil e habilidades a partir das informações cadastradas.
 * As sugestões são revisadas pelo aluno antes de qualquer alteração.
 */

const TAMANHO_MINIMO_DESCRICAO = 40;

export interface ProfileSuggestion {
  id: string;
  origem: string; // ex.: "perfil.biografia", "experiencia:e1"
  motivo: string;
  sugestao: string;
  link?: '/perfil' | '/experiencias' | '/projetos';
}

export interface SkillSuggestionReason {
  tipo: 'experiencia' | 'projeto';
  origemId: string;
  motivo: string;
}

export interface SkillSuggestion {
  habilidade: string;
  motivos: SkillSuggestionReason[];
}

/** Identifica campos potencialmente incompletos e descrições muito curtas. */
export function buildProfileSuggestions(
  perfil: { bio?: string; course?: string },
  experiences: Experience[],
  projects: Project[]
): ProfileSuggestion[] {
  const sugestoes: ProfileSuggestion[] = [];

  if (!perfil.bio || perfil.bio.trim().length < 20) {
    sugestoes.push({
      id: 'perfil.biografia',
      origem: 'Biografia do perfil',
      motivo: !perfil.bio ? 'O campo "Biografia" está vazio.' : 'A biografia é muito curta.',
      sugestao: 'Escreva um breve resumo sobre você, seus interesses e objetivos profissionais.',
      link: '/perfil',
    });
  }

  if (!perfil.course) {
    sugestoes.push({
      id: 'perfil.curso',
      origem: 'Curso',
      motivo: 'O campo "Curso" está vazio.',
      sugestao: 'Informe seu curso para que professores e administradores encontrem seu perfil na pesquisa.',
      link: '/perfil',
    });
  }

  experiences.forEach((exp) => {
    const tamanho = (exp.description || '').trim().length;
    if (tamanho < TAMANHO_MINIMO_DESCRICAO) {
      sugestoes.push({
        id: `experiencia:${exp.id}`,
        origem: `Experiência em "${exp.institution}"`,
        motivo: `A descrição tem ${tamanho} caractere(s) (recomendado: pelo menos ${TAMANHO_MINIMO_DESCRICAO}).`,
        sugestao: `Detalhe melhor suas atividades e resultados na experiência de ${exp.role} em ${exp.institution}.`,
        link: '/experiencias',
      });
    }
  });

  projects.forEach((proj) => {
    const tamanho = (proj.description || '').trim().length;
    if (tamanho < TAMANHO_MINIMO_DESCRICAO) {
      sugestoes.push({
        id: `projeto:${proj.id}`,
        origem: `Projeto "${proj.name}"`,
        motivo: `A descrição tem ${tamanho} caractere(s) (recomendado: pelo menos ${TAMANHO_MINIMO_DESCRICAO}).`,
        sugestao: `Descreva melhor o objetivo, seu papel e o resultado do projeto "${proj.name}".`,
        link: '/projetos',
      });
    }
  });

  return sugestoes;
}

// Dicionário simples de palavras-chave -> habilidade técnica sugerida.
// Base mínima para a primeira versão; pode ser expandida livremente sem
// alterar o restante da lógica.
const DICIONARIO_HABILIDADES: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React',
  node: 'Node.js',
  express: 'Express',
  postgres: 'PostgreSQL',
  sql: 'SQL',
  python: 'Python',
  java: 'Java',
  docker: 'Docker',
  git: 'Git',
  figma: 'Figma',
  tailwind: 'Tailwind CSS',
  api: 'Desenvolvimento de APIs',
  lideranca: 'Liderança',
  'gestao de projetos': 'Gestão de Projetos',
};

function extrairHabilidades(texto: string): string[] {
  const encontradas = new Set<string>();
  const textoLower = texto.toLowerCase();
  for (const [palavraChave, habilidade] of Object.entries(DICIONARIO_HABILIDADES)) {
    if (textoLower.includes(palavraChave)) {
      encontradas.add(habilidade);
    }
  }
  return [...encontradas];
}

/** Sugere habilidades relacionadas a experiências e projetos, com justificativas. */
export function buildSkillSuggestions(
  experiences: Experience[],
  projects: Project[],
  existingSkills: Skill[]
): SkillSuggestion[] {
  const jaPossui = new Set(existingSkills.map((s) => s.name.trim().toLowerCase()));
  const porHabilidade = new Map<string, SkillSuggestion>();

  const registrar = (texto: string, tipo: SkillSuggestionReason['tipo'], origemId: string, motivo: string) => {
    extrairHabilidades(texto).forEach((habilidade) => {
      if (jaPossui.has(habilidade.toLowerCase())) return;
      if (!porHabilidade.has(habilidade)) {
        porHabilidade.set(habilidade, { habilidade, motivos: [] });
      }
      porHabilidade.get(habilidade)!.motivos.push({ tipo, origemId, motivo });
    });
  };

  experiences.forEach((exp) =>
    registrar(
      `${exp.role} ${exp.description}`,
      'experiencia',
      exp.id,
      `sugerida a partir da experiência "${exp.role} em ${exp.institution}"`
    )
  );
  projects.forEach((proj) =>
    registrar(
      `${proj.name} ${proj.description} ${proj.technologies.join(' ')}`,
      'projeto',
      proj.id,
      `sugerida a partir do projeto "${proj.name}"`
    )
  );

  return [...porHabilidade.values()];
}

/** Categoria plausível para uma habilidade sugerida, usada só como valor
 * inicial ao aceitar a sugestão — o aluno pode ajustar depois. */
export function inferSkillCategory(nome: string): Skill['category'] {
  const linguagens = ['javascript', 'typescript', 'python', 'java'];
  const frameworks = ['react', 'node.js', 'express', 'tailwind css'];
  const bancos = ['postgresql', 'sql'];
  const ferramentas = ['docker', 'git', 'figma'];

  const nomeLower = nome.toLowerCase();
  if (linguagens.includes(nomeLower)) return 'linguagem';
  if (frameworks.includes(nomeLower)) return 'framework';
  if (bancos.includes(nomeLower)) return 'banco-de-dados';
  if (ferramentas.includes(nomeLower)) return 'ferramenta';
  return 'outro';
}
