import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Activity,
  Certificate,
  Course,
  Experience,
  Notification,
  Project,
  Skill,
} from '@/types';
import { api } from '@/lib/apiClient';
import {
  BackendCertificado,
  BackendCurso,
  BackendExperiencia,
  BackendHabilidade,
  BackendProjeto,
  certificadoParaBackend,
  cursoParaBackend,
  experienciaParaBackend,
  habilidadeParaBackend,
  mapCertificado,
  mapCurso,
  mapExperiencia,
  mapHabilidade,
  mapProjeto,
  projetoParaBackend,
} from '@/lib/mappers';
import { useAuth } from './useAuth';
import { useLocalStorage } from './useLocalStorage';

interface DataContextValue {
  projects: Project[];
  experiences: Experience[];
  courses: Course[];
  certificates: Certificate[];
  skills: Skill[];
  notifications: Notification[];
  activities: Activity[];
  /** Mensagem do último erro de comunicação com a API (ex.: falha ao salvar). */
  error: string;
  dataLoading: boolean;
  dataReady: boolean;
  clearError: () => void;

  addProject: (p: Omit<Project, 'id'>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  removeProject: (id: string) => void;

  addExperience: (e: Omit<Experience, 'id'>) => void;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  removeExperience: (id: string) => void;

  addCourse: (c: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  removeCourse: (id: string) => void;

  addCertificate: (c: Omit<Certificate, 'id'>) => void;
  updateCertificate: (id: string, patch: Partial<Certificate>) => void;
  removeCertificate: (id: string) => void;

  addSkill: (s: Omit<Skill, 'id'>) => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  removeSkill: (id: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;

  logActivity: (a: Omit<Activity, 'id' | 'date'>) => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

function genId(prefix: string) {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

/**
 * Dados do PRÓPRIO usuário logado (projetos, experiências, cursos,
 * certificados, habilidades), persistidos na API. Os endpoints do backend
 * são sempre restritos ao dono dos registros, então esta lista só contém
 * dados do usuário atual.
 *
 * Notificações e histórico de atividades ainda não existem no backend:
 * continuam armazenados localmente (navegador) como antes.
 */
export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const isAluno = user?.role === 'aluno';

  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [error, setError] = useState('');
  const [dataLoading, setDataLoading] = useState(true);
  const [dataReady, setDataReady] = useState(false);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('sgpa:notifications', []);
  const [activities, setActivities] = useLocalStorage<Activity[]>('sgpa:activities', []);

  const loadAll = useCallback(async () => {
    if (!isAluno) {
      setProjects([]);
      setExperiences([]);
      setCourses([]);
      setCertificates([]);
      setSkills([]);
      setDataLoading(false);
      setDataReady(false);
      return;
    }
    setDataLoading(true);
    setDataReady(false);
    setError('');
    try {
      const [pr, ex, cu, ce, ha] = await Promise.all([
        api.get<BackendProjeto[]>('/projetos'),
        api.get<BackendExperiencia[]>('/experiencias'),
        api.get<BackendCurso[]>('/cursos'),
        api.get<BackendCertificado[]>('/certificados'),
        api.get<BackendHabilidade[]>('/habilidades'),
      ]);
      setProjects(pr.map(mapProjeto));
      setExperiences(ex.map(mapExperiencia));
      setCourses(cu.map(mapCurso));
      setCertificates(ce.map(mapCertificado));
      setSkills(ha.map(mapHabilidade));
      setDataReady(true);
    } catch {
      setError('Não foi possível carregar seus dados. Verifique a conexão com o servidor.');
      setDataReady(false);
    } finally {
      setDataLoading(false);
    }
  }, [isAluno]);

  // Recarrega quando a pessoa logada muda (login/logout).
  useEffect(() => {
    loadAll();
  }, [loadAll, userId]);

  const falhou = (mensagem: string) => {
    setError(mensagem);
    loadAll(); // ressincroniza com o servidor
  };

  const logActivity: DataContextValue['logActivity'] = (a) => {
    setActivities((prev) => [{ ...a, id: genId('a'), date: new Date().toISOString() }, ...prev]);
  };

  // ---- Projetos ----
  const addProject: DataContextValue['addProject'] = (p) => {
    api
      .post<BackendProjeto>('/projetos', projetoParaBackend(p))
      .then((criado) => {
        setProjects((prev) => [mapProjeto(criado), ...prev]);
        logActivity({ userId: p.userId, description: `Adicionou o projeto "${p.name}"`, entity: 'projeto' });
      })
      .catch((e) => falhou(e.message ?? 'Não foi possível salvar o projeto.'));
  };
  const updateProject: DataContextValue['updateProject'] = (id, patch) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    api.put(`/projetos/${id}`, projetoParaBackend(patch)).catch((e) => falhou(e.message));
  };
  const removeProject: DataContextValue['removeProject'] = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    api.delete(`/projetos/${id}`).catch((e) => falhou(e.message));
  };

  // ---- Experiências ----
  const addExperience: DataContextValue['addExperience'] = (e) => {
    api
      .post<BackendExperiencia>('/experiencias', experienciaParaBackend(e))
      .then((criado) => {
        setExperiences((prev) => [mapExperiencia(criado), ...prev]);
        logActivity({
          userId: e.userId,
          description: `Adicionou a experiência em "${e.institution}"`,
          entity: 'experiencia',
        });
      })
      .catch((err) => falhou(err.message ?? 'Não foi possível salvar a experiência.'));
  };
  const updateExperience: DataContextValue['updateExperience'] = (id, patch) => {
    setExperiences((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    api.put(`/experiencias/${id}`, experienciaParaBackend(patch)).catch((e) => falhou(e.message));
  };
  const removeExperience: DataContextValue['removeExperience'] = (id) => {
    setExperiences((prev) => prev.filter((e) => e.id !== id));
    api.delete(`/experiencias/${id}`).catch((e) => falhou(e.message));
  };

  // ---- Cursos ----
  const addCourse: DataContextValue['addCourse'] = (c) => {
    api
      .post<BackendCurso>('/cursos', cursoParaBackend(c))
      .then((criado) => {
        setCourses((prev) => [mapCurso(criado), ...prev]);
        logActivity({ userId: c.userId, description: `Concluiu o curso "${c.name}"`, entity: 'curso' });
      })
      .catch((e) => falhou(e.message ?? 'Não foi possível salvar o curso.'));
  };
  const updateCourse: DataContextValue['updateCourse'] = (id, patch) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    api.put(`/cursos/${id}`, cursoParaBackend(patch)).catch((e) => falhou(e.message));
  };
  const removeCourse: DataContextValue['removeCourse'] = (id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    api.delete(`/cursos/${id}`).catch((e) => falhou(e.message));
  };

  // ---- Certificados ----
  const addCertificate: DataContextValue['addCertificate'] = (c) => {
    api
      .post<BackendCertificado>('/certificados', certificadoParaBackend(c))
      .then((criado) => {
        setCertificates((prev) => [mapCertificado(criado), ...prev]);
        logActivity({
          userId: c.userId,
          description: `Adicionou o certificado "${c.name}"`,
          entity: 'certificado',
        });
      })
      .catch((e) => falhou(e.message ?? 'Não foi possível salvar o certificado.'));
  };
  const updateCertificate: DataContextValue['updateCertificate'] = (id, patch) => {
    setCertificates((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    api.put(`/certificados/${id}`, certificadoParaBackend(patch)).catch((e) => falhou(e.message));
  };
  const removeCertificate: DataContextValue['removeCertificate'] = (id) => {
    setCertificates((prev) => prev.filter((c) => c.id !== id));
    api.delete(`/certificados/${id}`).catch((e) => falhou(e.message));
  };

  // ---- Habilidades ----
  const addSkill: DataContextValue['addSkill'] = (s) => {
    api
      .post<BackendHabilidade>('/habilidades', habilidadeParaBackend(s))
      .then((criado) => {
        setSkills((prev) => [mapHabilidade(criado), ...prev]);
        logActivity({ userId: s.userId, description: `Adicionou a habilidade "${s.name}"`, entity: 'habilidade' });
      })
      .catch((e) => falhou(e.message ?? 'Não foi possível salvar a habilidade.'));
  };
  const updateSkill: DataContextValue['updateSkill'] = (id, patch) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    api.put(`/habilidades/${id}`, habilidadeParaBackend(patch)).catch((e) => falhou(e.message));
  };
  const removeSkill: DataContextValue['removeSkill'] = (id) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    api.delete(`/habilidades/${id}`).catch((e) => falhou(e.message));
  };

  const markNotificationRead: DataContextValue['markNotificationRead'] = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };
  const markAllNotificationsRead: DataContextValue['markAllNotificationsRead'] = (uid) => {
    setNotifications((prev) => prev.map((n) => (n.userId === uid ? { ...n, read: true } : n)));
  };

  return (
    <DataContext.Provider
      value={{
        projects,
        experiences,
        courses,
        certificates,
        skills,
        notifications,
        activities,
        error,
        dataLoading,
        dataReady,
        clearError: () => setError(''),
        addProject,
        updateProject,
        removeProject,
        addExperience,
        updateExperience,
        removeExperience,
        addCourse,
        updateCourse,
        removeCourse,
        addCertificate,
        updateCertificate,
        removeCertificate,
        addSkill,
        updateSkill,
        removeSkill,
        markNotificationRead,
        markAllNotificationsRead,
        logActivity,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useAppData deve ser usado dentro de um DataProvider');
  return ctx;
}
