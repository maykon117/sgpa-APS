import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Mail, Hash, GraduationCap, MapPin } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { StudentFullProfile } from '@/lib/mappers';
import { Button } from '@/components/Button';
import { SkillTag } from '@/components/SkillTag';
import { EmptyState } from '@/components/EmptyState';
import { Avatar } from '@/components/Avatar';
import { AIAnalysisPanel } from '@/components/AIAnalysisPanel';
import { formatDate, experienceTypeLabel } from '@/utils/format';
import { Briefcase, FolderKanban } from 'lucide-react';
import { baixarCurriculoPdf } from '@/utils/exportResume';

export function AlunoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchStudentProfile } = useAuth();
  const [profile, setProfile] = useState<StudentFullProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    let cancelado = false;
    setLoading(true);
    if (!id) {
      setLoading(false);
      return;
    }
    fetchStudentProfile(id).then((p) => {
      if (!cancelado) {
        setProfile(p);
        setLoading(false);
      }
    });
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return <p className="text-sm text-ink-soft">Carregando perfil...</p>;
  }

  if (!profile) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="Aluno não encontrado"
        description="O perfil que você tentou acessar não existe mais."
        action={
          <Button onClick={() => navigate('/alunos')} icon={ArrowLeft}>
            Voltar para consulta
          </Button>
        }
      />
    );
  }

  const student = profile.user;
  const studentProjects = profile.projects;
  const studentExperiences = profile.experiences;
  const studentCourses = profile.courses;
  const studentCertificates = profile.certificates;
  const studentSkills = profile.skills;

  const handleBaixarPdf = async () => {
    setPdfError('');
    setGerandoPdf(true);
    try {
      await baixarCurriculoPdf({
        user: student,
        projects: studentProjects,
        experiences: studentExperiences,
        courses: studentCourses,
        certificates: studentCertificates,
        skills: studentSkills,
      });
    } catch (error) {
      console.error('Falha ao gerar o PDF do currículo do aluno:', error);
      setPdfError('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      setGerandoPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <button
          onClick={() => navigate('/alunos')}
          className="flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <ArrowLeft size={16} /> Voltar para consulta
        </button>
        <Button icon={Download} onClick={handleBaixarPdf} disabled={gerandoPdf}>
          {gerandoPdf ? 'Gerando PDF...' : 'Baixar PDF'}
        </Button>
      </div>
      {pdfError && <p role="alert" className="text-sm text-red-600">{pdfError}</p>}

      <div className="rounded-2xl border border-line bg-card p-6 shadow-soft no-print">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar name={student.name} avatarUrl={student.avatarUrl} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-ink sm:text-xl">{student.name}</h1>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
              <span className="flex items-center gap-1.5">
                <GraduationCap size={14} /> {student.course}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail size={14} /> {student.email}
              </span>
              {student.registration && (
                <span className="flex items-center gap-1.5">
                  <Hash size={14} /> {student.registration}
                </span>
              )}
              {student.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} /> {student.location}
                </span>
              )}
            </div>
          </div>
          {student.semester && (
            <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
              {student.semester}º semestre
            </span>
          )}
        </div>
        {student.bio && <p className="mt-4 text-sm leading-relaxed text-ink-soft">{student.bio}</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 no-print">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
            <div className="mb-3 flex items-center gap-2">
              <Briefcase size={16} className="text-primary-600" />
              <h2 className="text-sm font-semibold text-ink">Experiências</h2>
            </div>
            {studentExperiences.length === 0 ? (
              <p className="text-xs text-ink-soft">Nenhuma experiência cadastrada.</p>
            ) : (
              <ul className="space-y-3">
                {studentExperiences.map((exp) => (
                  <li key={exp.id} className="border-l-2 border-primary-200 pl-4">
                    <p className="text-sm font-semibold text-ink">{exp.role}</p>
                    <p className="text-xs text-ink-soft">
                      {exp.institution} · {experienceTypeLabel(exp.type)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(exp.startDate)} — {exp.endDate ? formatDate(exp.endDate) : 'Atual'}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
            <div className="mb-3 flex items-center gap-2">
              <FolderKanban size={16} className="text-primary-600" />
              <h2 className="text-sm font-semibold text-ink">Projetos</h2>
            </div>
            {studentProjects.length === 0 ? (
              <p className="text-xs text-ink-soft">Nenhum projeto cadastrado.</p>
            ) : (
              <ul className="divide-y divide-line">
                {studentProjects.map((p) => (
                  <li key={p.id} className="py-3">
                    <p className="text-sm font-semibold text-ink">{p.name}</p>
                    <p className="text-xs text-ink-soft">{p.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
            <h2 className="mb-3 text-sm font-semibold text-ink">Habilidades</h2>
            {studentSkills.length === 0 ? (
              <p className="text-xs text-ink-soft">Nenhuma habilidade cadastrada.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {studentSkills.map((s) => (
                  <SkillTag key={s.id} skill={s} />
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
            <h2 className="mb-3 text-sm font-semibold text-ink">Cursos ({studentCourses.length})</h2>
            <ul className="space-y-2 text-sm">
              {studentCourses.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-ink-soft">{c.institution}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
            <h2 className="mb-3 text-sm font-semibold text-ink">Certificados ({studentCertificates.length})</h2>
            <ul className="space-y-2 text-sm">
              {studentCertificates.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-ink-soft">{c.institution}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="no-print space-y-6">
        <AIAnalysisPanel mode="professor" studentId={student.id} studentName={student.name} />
      </div>
    </div>
  );
}
