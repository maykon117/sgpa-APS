import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Users, GraduationCap, ChevronRight, LayoutGrid, List as ListIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { StudentSummary } from '@/lib/mappers';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { EmptyState } from '@/components/EmptyState';
import { Avatar } from '@/components/Avatar';

export function Alunos() {
  const { searchStudents } = useAuth();
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [courseFilter, setCourseFilter] = useState('todos');
  const [semesterFilter, setSemesterFilter] = useState('todos');
  const [skillFilter, setSkillFilter] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    let cancelado = false;
    searchStudents()
      .then((lista) => {
        if (!cancelado) setStudents(lista);
      })
      .catch(() => {
        if (!cancelado) setLoadError('Não foi possível carregar os alunos. Tente novamente.');
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const courseOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.course).filter(Boolean))) as string[],
    [students]
  );
  const semesterOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.semester).filter(Boolean))).sort((a, b) => (a as number) - (b as number)),
    [students]
  );

  useEffect(() => {
    // O filtro por habilidade é feito no servidor (as habilidades de cada aluno
    // não vêm na listagem); recarrega a lista quando o texto muda.
    const t = setTimeout(() => {
      searchStudents({ habilidade: skillFilter.trim() || undefined })
        .then(setStudents)
        .catch(() => setLoadError('Não foi possível carregar os alunos. Tente novamente.'));
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillFilter]);

  const filtered = students.filter((s) => {
    const matchesQuery =
      !query.trim() ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.registration?.toLowerCase().includes(query.toLowerCase());
    const matchesCourse = courseFilter === 'todos' || s.course === courseFilter;
    const matchesSemester = semesterFilter === 'todos' || String(s.semester) === semesterFilter;
    return matchesQuery && matchesCourse && matchesSemester;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink sm:text-2xl">Consultar Alunos</h1>
        <p className="mt-1 text-sm text-ink-soft">Pesquise e filtre os perfis acadêmicos dos alunos.</p>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 shadow-soft sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input icon={Search} placeholder="Buscar por nome ou matrícula..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <Select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            options={[{ value: 'todos', label: 'Todos os cursos' }, ...courseOptions.map((c) => ({ value: c, label: c }))]}
          />
          <Select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            options={[
              { value: 'todos', label: 'Todos os semestres' },
              ...semesterOptions.map((s) => ({ value: String(s), label: `${s}º semestre` })),
            ]}
          />
          <Input
            placeholder="Filtrar por habilidade..."
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft">{filtered.length} aluno(s) encontrado(s)</p>
        <div className="flex gap-1 rounded-lg border border-line bg-white p-1">
          <button
            onClick={() => setView('grid')}
            aria-label="Ver em cards"
            className={`rounded-md p-1.5 ${view === 'grid' ? 'bg-primary-50 text-primary-600' : 'text-ink-soft'}`}
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setView('list')}
            aria-label="Ver em tabela"
            className={`rounded-md p-1.5 ${view === 'list' ? 'bg-primary-50 text-primary-600' : 'text-ink-soft'}`}
          >
            <ListIcon size={15} />
          </button>
        </div>
      </div>

      {loadError && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{loadError}</p>}

      {loading ? (
        <p className="text-sm text-ink-soft">Carregando alunos...</p>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum aluno encontrado" description="Tente ajustar os filtros de busca." />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const skillCount = s.totalHabilidades;
            const experienceCount = s.totalExperiencias;
            const projectCount = s.totalProjetos;
            return (
              <button
                key={s.id}
                onClick={() => navigate(`/alunos/${s.id}`)}
                className="flex flex-col rounded-2xl border border-line bg-card p-5 text-left shadow-soft transition-shadow hover:shadow-card"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={s.name} avatarUrl={s.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{s.name}</p>
                    <p className="flex items-center gap-1 truncate text-xs text-ink-soft">
                      <GraduationCap size={12} /> {s.course}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-4 border-t border-line pt-3 text-xs text-ink-soft">
                  <span>{s.semester}º sem.</span>
                  <span>{projectCount} proj.</span>
                  <span>{experienceCount} exp.</span>
                  <span>{skillCount} hab.</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium">Curso</th>
                  <th className="px-4 py-3 font-medium">Semestre</th>
                  <th className="px-4 py-3 font-medium">Matrícula</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/alunos/${s.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="flex items-center gap-2.5 whitespace-nowrap px-4 py-3">
                      <Avatar name={s.name} avatarUrl={s.avatarUrl} size="sm" />
                      {s.name}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{s.course}</td>
                    <td className="px-4 py-3 text-ink-soft">{s.semester}º</td>
                    <td className="px-4 py-3 text-ink-soft">{s.registration}</td>
                    <td className="px-4 py-3 text-right">
                      <ChevronRight size={16} className="ml-auto text-ink-soft" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
