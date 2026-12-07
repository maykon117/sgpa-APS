import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, UserRole, UserStatus } from '@/types';
import { api, getToken, setToken, ApiError } from '@/lib/apiClient';
import {
  mapUsuario,
  BackendUsuario,
  BackendPerfil,
  mapAlunoBusca,
  BackendAlunoBusca,
  StudentSummary,
  mapPerfilCompleto,
  BackendPerfilCompleto,
  StudentFullProfile,
  patchParaConta,
  patchParaPerfil,
} from '@/lib/mappers';

interface RegisterInput {
  name: string;
  email: string;
  registration: string;
  course: string;
  semester: number;
  password: string;
  role: UserRole;
}

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  registration?: string;
  course?: string;
  semester?: number;
}

interface Resultado {
  ok: boolean;
  message?: string;
}

export interface StudentSearchFilters {
  busca?: string;
  curso?: string;
  semestre?: number;
  habilidade?: string;
}

interface AuthContextValue {
  user: User | null;
  /** true enquanto a sessão é restaurada a partir do token salvo (no primeiro
   * carregamento da página). Evita redirecionar para /login antes de saber
   * se já existe uma sessão válida. */
  loading: boolean;
  /** Lista completa de usuários — só é preenchida (e só funciona no backend)
   * para quem está logado como administrador. */
  users: User[];
  login: (email: string, password: string) => Promise<Resultado>;
  logout: () => void;
  register: (input: RegisterInput) => Promise<Resultado>;
  updateUser: (id: string, patch: Partial<User>) => Promise<Resultado>;
  changePassword: (senhaAtual: string, novaSenha: string) => Promise<Resultado>;
  setUserStatus: (id: string, status: UserStatus) => Promise<Resultado>;
  createUser: (input: CreateUserInput) => Promise<Resultado>;
  removeUser: (id: string) => Promise<Resultado>;
  /** RF20 — professor pesquisa/consulta alunos. */
  searchStudents: (filters?: StudentSearchFilters) => Promise<StudentSummary[]>;
  /** RF20 — professor consulta o perfil completo de um aluno. */
  fetchStudentProfile: (id: string) => Promise<StudentFullProfile | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function carregarUsuarioAtual(): Promise<User> {
  const [usuario, perfil] = await Promise.all([
    api.get<BackendUsuario>('/auth/me'),
    api.get<BackendPerfil>('/perfil/me'),
  ]);
  return mapUsuario(usuario, perfil);
}

function extrairMensagemErro(err: unknown, padrao: string): string {
  if (err instanceof ApiError) return err.message;
  return padrao;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Restaura a sessão a partir do token salvo (ex.: usuário recarregou a página).
  useEffect(() => {
    let cancelado = false;
    async function restaurar() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const restaurado = await carregarUsuarioAtual();
        if (!cancelado) setUser(restaurado);
      } catch {
        // Token inválido/expirado — limpa e volta para a tela de login.
        setToken(null);
      } finally {
        if (!cancelado) setLoading(false);
      }
    }
    restaurar();
    return () => {
      cancelado = true;
    };
  }, []);

  const refreshUsers = useCallback(async () => {
    if (user?.role !== 'administrador') {
      setUsers([]);
      return;
    }
    try {
      const linhas = await api.get<BackendUsuario[]>('/usuarios');
      setUsers(linhas.map((u) => mapUsuario(u)));
    } catch {
      setUsers([]);
    }
  }, [user?.role]);

  // Mantém a lista de usuários (tela de Admin) sincronizada com o papel do usuário logado.
  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  const login: AuthContextValue['login'] = async (email, password) => {
    try {
      const resposta = await api.post<{ token: string }>('/auth/login', { email, senha: password });
      setToken(resposta.token);
      const logado = await carregarUsuarioAtual();
      setUser(logado);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível entrar.') };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setUsers([]);
  };

  const register: AuthContextValue['register'] = async (input) => {
    try {
      // Por segurança, o backend sempre cria a conta como "aluno" — ver
      // observação na tela de Cadastro. Contas de professor/administrador
      // são criadas pelo administrador (Admin > Novo usuário).
      const resposta = await api.post<{ token: string }>('/auth/cadastro', {
        nome: input.name,
        email: input.email,
        senha: input.password,
      });
      setToken(resposta.token);

      // Preenche matrícula/curso/semestre já no cadastro (o backend cria o
      // perfil vazio por padrão).
      await api.put('/perfil/me', {
        matricula: input.registration,
        curso: input.course,
        semestre: input.semester,
      });

      const registrado = await carregarUsuarioAtual();
      setUser(registrado);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível criar a conta.') };
    }
  };

  const updateUser: AuthContextValue['updateUser'] = async (id, patch) => {
    try {
      if (user && id === user.id) {
        // Autoatendimento: o próprio usuário editando a si mesmo.
        const contaBody = patchParaConta(patch);
        const perfilBody = patchParaPerfil(patch);

        if (Object.keys(contaBody).length > 0) {
          await api.put('/auth/me', contaBody);
        }
        if (Object.keys(perfilBody).length > 0) {
          await api.put('/perfil/me', perfilBody);
        }
        if (patch.avatarUrl !== undefined) {
          await api.put('/perfil/me/foto', { avatarUrl: patch.avatarUrl || null });
        }

        const atualizado = await carregarUsuarioAtual();
        setUser(atualizado);
      } else {
        // Administrador editando OUTRO usuário.
        const contaBody = patchParaConta(patch);
        const perfilBody: Record<string, unknown> = {};
        if (patch.registration !== undefined) perfilBody.matricula = patch.registration;
        if (patch.course !== undefined) perfilBody.curso = patch.course;
        if (patch.semester !== undefined) perfilBody.semestre = patch.semester;

        if (Object.keys(contaBody).length > 0) {
          await api.patch(`/usuarios/${id}`, contaBody);
        }
        if (patch.role !== undefined) {
          await api.patch(`/usuarios/${id}/papel`, { papel: patch.role });
        }
        if (Object.keys(perfilBody).length > 0) {
          await api.patch(`/usuarios/${id}/perfil`, perfilBody);
        }
        await refreshUsers();
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível salvar as alterações.') };
    }
  };

  const changePassword: AuthContextValue['changePassword'] = async (senhaAtual, novaSenha) => {
    try {
      await api.put('/auth/me/senha', { senhaAtual, novaSenha });
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível atualizar a senha.') };
    }
  };

  const setUserStatus: AuthContextValue['setUserStatus'] = async (id, status) => {
    try {
      await api.patch(`/usuarios/${id}/status`, { ativo: status === 'ativo' });
      await refreshUsers();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível atualizar o status.') };
    }
  };

  const createUser: AuthContextValue['createUser'] = async (input) => {
    try {
      await api.post('/usuarios', {
        nome: input.name,
        email: input.email,
        senha: input.password,
        papel: input.role,
        matricula: input.registration,
        curso: input.course,
        semestre: input.semester,
      });
      await refreshUsers();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível criar o usuário.') };
    }
  };

  const removeUser: AuthContextValue['removeUser'] = async (id) => {
    try {
      await api.delete(`/usuarios/${id}`);
      await refreshUsers();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extrairMensagemErro(err, 'Não foi possível excluir o usuário.') };
    }
  };

  const searchStudents: AuthContextValue['searchStudents'] = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.busca) params.set('busca', filters.busca);
    if (filters.curso) params.set('curso', filters.curso);
    if (filters.semestre) params.set('semestre', String(filters.semestre));
    if (filters.habilidade) params.set('habilidade', filters.habilidade);
    const query = params.toString();

    const linhas = await api.get<BackendAlunoBusca[]>(`/busca/alunos${query ? `?${query}` : ''}`);
    return linhas.map(mapAlunoBusca);
  };

  const fetchStudentProfile: AuthContextValue['fetchStudentProfile'] = async (id) => {
    try {
      const dados = await api.get<BackendPerfilCompleto>(`/busca/alunos/${id}`);
      return mapPerfilCompleto(dados);
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        users,
        login,
        logout,
        register,
        updateUser,
        changePassword,
        setUserStatus,
        createUser,
        removeUser,
        searchStudents,
        fetchStudentProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  return ctx;
}
