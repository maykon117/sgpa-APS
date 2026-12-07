// Conversão entre o formato de dados do backend (português, snake_case,
// tabelas separadas de usuario/perfil) e os tipos do frontend (inglês,
// camelCase, um único objeto User). Mantém o restante do app (páginas e
// componentes) inalterado — só os hooks que chamam a API usam isto.

import {
  User,
  UserRole,
  UserStatus,
  Experience,
  ExperienceType,
  Project,
  Course,
  Certificate,
  Skill,
  SkillLevel,
} from '@/types';

// ---------------------------------------------------------------------------
// Usuário / Perfil
// ---------------------------------------------------------------------------

export interface BackendUsuario {
  id: string;
  nome: string;
  email: string;
  papel: UserRole;
  ativo?: boolean;
  avatar_url?: string | null;
  criado_em?: string;
}

export interface BackendPerfil {
  curso?: string | null;
  instituicao?: string | null;
  biografia?: string | null;
  telefone?: string | null;
  cidade?: string | null;
  matricula?: string | null;
  semestre?: number | null;
  linkedin_url?: string | null;
  github_url?: string | null;
}

/** Junta a linha de `usuarios` com a de `perfis` no formato `User` do frontend. */
export function mapUsuario(usuario: BackendUsuario, perfil?: BackendPerfil | null): User {
  return {
    id: usuario.id,
    name: usuario.nome,
    email: usuario.email,
    role: usuario.papel,
    status: (usuario.ativo === false ? 'inativo' : 'ativo') as UserStatus,
    avatarUrl: usuario.avatar_url ?? undefined,
    registration: perfil?.matricula ?? undefined,
    course: perfil?.curso ?? undefined,
    institution: perfil?.instituicao ?? undefined,
    semester: perfil?.semestre ?? undefined,
    bio: perfil?.biografia ?? undefined,
    phone: perfil?.telefone ?? undefined,
    location: perfil?.cidade ?? undefined,
    linkedin: perfil?.linkedin_url ?? undefined,
    github: perfil?.github_url ?? undefined,
    createdAt: usuario.criado_em ?? new Date().toISOString(),
  };
}

/** Resultado de um item de `GET /api/busca/alunos` — já vem achatado, com contadores. */
export interface BackendAlunoBusca extends BackendUsuario, BackendPerfil {
  total_experiencias: number;
  total_projetos: number;
  total_habilidades: number;
}

export interface StudentSummary extends User {
  totalExperiencias: number;
  totalProjetos: number;
  totalHabilidades: number;
}

export function mapAlunoBusca(row: BackendAlunoBusca): StudentSummary {
  return {
    ...mapUsuario(row, row),
    totalExperiencias: row.total_experiencias,
    totalProjetos: row.total_projetos,
    totalHabilidades: row.total_habilidades,
  };
}

/** Campos que o PRÓPRIO usuário pode alterar em si mesmo (conta + perfil). */
export function patchParaConta(patch: Partial<User>) {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.nome = patch.name;
  if (patch.email !== undefined) body.email = patch.email;
  return body;
}

export function patchParaPerfil(patch: Partial<User>) {
  const body: Record<string, unknown> = {};
  if (patch.course !== undefined) body.curso = patch.course;
  if (patch.bio !== undefined) body.biografia = patch.bio;
  if (patch.phone !== undefined) body.telefone = patch.phone;
  if (patch.location !== undefined) body.cidade = patch.location;
  if (patch.registration !== undefined) body.matricula = patch.registration;
  if (patch.semester !== undefined) body.semestre = patch.semester;
  if (patch.linkedin !== undefined) body.linkedin_url = patch.linkedin;
  if (patch.github !== undefined) body.github_url = patch.github;
  return body;
}

// ---------------------------------------------------------------------------
// Experiências
// ---------------------------------------------------------------------------

export interface BackendExperiencia {
  id: string;
  usuario_id: string;
  instituicao: string;
  cargo: string;
  tipo: string;
  data_inicio: string;
  data_fim: string | null;
  descricao: string | null;
}

export function mapExperiencia(e: BackendExperiencia): Experience {
  return {
    id: e.id,
    userId: e.usuario_id,
    institution: e.instituicao,
    role: e.cargo,
    type: e.tipo as ExperienceType,
    startDate: e.data_inicio,
    endDate: e.data_fim,
    description: e.descricao ?? '',
  };
}

export function experienciaParaBackend(patch: Partial<Experience>) {
  const body: Record<string, unknown> = {};
  if (patch.institution !== undefined) body.instituicao = patch.institution;
  if (patch.role !== undefined) body.cargo = patch.role;
  if (patch.type !== undefined) body.tipo = patch.type;
  if (patch.startDate !== undefined) body.data_inicio = patch.startDate || null;
  if (patch.endDate !== undefined) body.data_fim = patch.endDate || null;
  if (patch.description !== undefined) body.descricao = patch.description;
  return body;
}

// ---------------------------------------------------------------------------
// Projetos
// ---------------------------------------------------------------------------

export interface BackendProjeto {
  id: string;
  usuario_id: string;
  nome: string;
  descricao: string | null;
  tecnologias: string | null;
  data_inicio: string | null;
  link: string | null;
  github_url: string | null;
  image_url: string | null;
}

export function mapProjeto(p: BackendProjeto): Project {
  return {
    id: p.id,
    userId: p.usuario_id,
    name: p.nome,
    description: p.descricao ?? '',
    technologies: p.tecnologias ? p.tecnologias.split(',').map((t) => t.trim()).filter(Boolean) : [],
    projectUrl: p.link ?? undefined,
    githubUrl: p.github_url ?? undefined,
    imageUrl: p.image_url ?? undefined,
    date: p.data_inicio ?? '',
  };
}

export function projetoParaBackend(patch: Partial<Project>) {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.nome = patch.name;
  if (patch.description !== undefined) body.descricao = patch.description;
  if (patch.technologies !== undefined) body.tecnologias = patch.technologies.join(', ');
  if (patch.date !== undefined) body.data_inicio = patch.date || null;
  if (patch.projectUrl !== undefined) body.link = patch.projectUrl;
  if (patch.githubUrl !== undefined) body.github_url = patch.githubUrl;
  if (patch.imageUrl !== undefined) body.image_url = patch.imageUrl;
  return body;
}

// ---------------------------------------------------------------------------
// Cursos
// ---------------------------------------------------------------------------

export interface BackendCurso {
  id: string;
  usuario_id: string;
  nome: string;
  instituicao: string;
  carga_horaria: number | null;
  data_fim: string | null;
  descricao: string | null;
}

export function mapCurso(c: BackendCurso): Course {
  return {
    id: c.id,
    userId: c.usuario_id,
    name: c.nome,
    institution: c.instituicao,
    completionDate: c.data_fim ?? '',
    workload: c.carga_horaria ?? 0,
    description: c.descricao ?? '',
  };
}

export function cursoParaBackend(patch: Partial<Course>) {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.nome = patch.name;
  if (patch.institution !== undefined) body.instituicao = patch.institution;
  if (patch.workload !== undefined) body.carga_horaria = patch.workload;
  if (patch.completionDate !== undefined) body.data_fim = patch.completionDate || null;
  if (patch.description !== undefined) body.descricao = patch.description;
  return body;
}

// ---------------------------------------------------------------------------
// Certificados
// ---------------------------------------------------------------------------

export interface BackendCertificado {
  id: string;
  usuario_id: string;
  nome: string;
  instituicao: string;
  data_emissao: string | null;
  url_comprovante: string | null;
  codigo: string | null;
  nome_arquivo: string | null;
}

export function mapCertificado(c: BackendCertificado): Certificate {
  return {
    id: c.id,
    userId: c.usuario_id,
    name: c.nome,
    institution: c.instituicao,
    date: c.data_emissao ?? '',
    code: c.codigo ?? '',
    url: c.url_comprovante ?? undefined,
    fileName: c.nome_arquivo ?? undefined,
  };
}

export function certificadoParaBackend(patch: Partial<Certificate>) {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.nome = patch.name;
  if (patch.institution !== undefined) body.instituicao = patch.institution;
  if (patch.date !== undefined) body.data_emissao = patch.date || null;
  if (patch.code !== undefined) body.codigo = patch.code;
  if (patch.url !== undefined) body.url_comprovante = patch.url;
  if (patch.fileName !== undefined) body.nome_arquivo = patch.fileName;
  return body;
}

// ---------------------------------------------------------------------------
// Habilidades
// ---------------------------------------------------------------------------

export interface BackendHabilidade {
  id: string;
  usuario_id: string;
  nome: string;
  nivel: string | null;
  categoria: string | null;
}

export function mapHabilidade(h: BackendHabilidade): Skill {
  return {
    id: h.id,
    userId: h.usuario_id,
    name: h.nome,
    level: (h.nivel ?? 'basico') as SkillLevel,
    category: (h.categoria ?? 'outro') as Skill['category'],
  };
}

export function habilidadeParaBackend(patch: Partial<Skill>) {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.nome = patch.name;
  if (patch.level !== undefined) body.nivel = patch.level;
  if (patch.category !== undefined) body.categoria = patch.category;
  return body;
}

// ---------------------------------------------------------------------------
// Perfil completo (usado pela consulta do professor — GET /api/busca/alunos/:id)
// ---------------------------------------------------------------------------

export interface BackendPerfilCompleto {
  usuario: BackendUsuario;
  perfil: BackendPerfil | null;
  experiencias: BackendExperiencia[];
  projetos: BackendProjeto[];
  cursos: BackendCurso[];
  certificados: BackendCertificado[];
  habilidades: BackendHabilidade[];
}

export interface StudentFullProfile {
  user: User;
  experiences: Experience[];
  projects: Project[];
  courses: Course[];
  certificates: Certificate[];
  skills: Skill[];
}

export function mapPerfilCompleto(data: BackendPerfilCompleto): StudentFullProfile {
  return {
    user: mapUsuario(data.usuario, data.perfil),
    experiences: data.experiencias.map(mapExperiencia),
    projects: data.projetos.map(mapProjeto),
    courses: data.cursos.map(mapCurso),
    certificates: data.certificados.map(mapCertificado),
    skills: data.habilidades.map(mapHabilidade),
  };
}
