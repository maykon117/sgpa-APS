import React, { useState } from 'react';
import { Download, Mail } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppData } from '@/hooks/useAppData';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/Input';
import { ResumeView } from '@/components/ResumeView';
import { baixarCurriculoPdf } from '@/utils/exportResume';

export function Curriculo() {
  const { user } = useAuth();
  const { projects, experiences, courses, certificates, skills, dataLoading, dataReady } = useAppData();
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [destinatario, setDestinatario] = useState('');
  const [emailError, setEmailError] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [gerandoPdf, setGerandoPdf] = useState(false);

  if (!user) return null;

  const myProjects = projects.filter((p) => p.userId === user.id);
  const myExperiences = experiences.filter((e) => e.userId === user.id);
  const myCourses = courses.filter((c) => c.userId === user.id);
  const myCertificates = certificates.filter((c) => c.userId === user.id);
  const mySkills = skills.filter((s) => s.userId === user.id);
  const canExport = dataReady && !dataLoading;

  const handleEnviarEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinatario.trim() || !destinatario.includes('@')) {
      setEmailError('Informe um e-mail válido.');
      return;
    }

    const assunto = `Currículo — ${user.name}`;
    const corpo = [
      `Olá,`,
      ``,
      `Segue um resumo do meu currículo, gerado pelo SGPA.`,
      ``,
      `Nome: ${user.name}`,
      user.course ? `Curso: ${user.course}` : null,
      mySkills.length ? `Principais habilidades: ${mySkills.map((s) => s.name).join(', ')}` : null,
      ``,
      `Para ver o currículo completo, acesse o SGPA ou peça o PDF em anexo.`,
    ]
      .filter(Boolean)
      .join('\n');

    window.location.href = `mailto:${encodeURIComponent(destinatario)}?subject=${encodeURIComponent(
      assunto
    )}&body=${encodeURIComponent(corpo)}`;

    setEmailModalOpen(false);
    setDestinatario('');
    setEmailError('');
  };

  const handleBaixarPdf = async () => {
    setPdfError('');
    setGerandoPdf(true);
    try {
      await baixarCurriculoPdf({
        user,
        projects: myProjects,
        experiences: myExperiences,
        courses: myCourses,
        certificates: myCertificates,
        skills: mySkills,
      });
    } catch (error) {
      console.error('Falha ao gerar o PDF do currículo:', error);
      setPdfError('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      setGerandoPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="text-xl font-bold text-ink sm:text-2xl">Currículo</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Baixe o currículo completo em PDF pronto para impressão.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" icon={Mail} onClick={() => setEmailModalOpen(true)} disabled={!canExport}>
            Enviar por e-mail
          </Button>
          <Button icon={Download} onClick={handleBaixarPdf} disabled={!canExport || gerandoPdf}>
            {gerandoPdf ? 'Gerando PDF...' : 'Baixar PDF'}
          </Button>
        </div>
        {pdfError && <p role="alert" className="text-sm text-red-600">{pdfError}</p>}
      </div>

      {dataLoading ? (
        <p role="status" className="text-sm text-ink-soft">Carregando dados do currículo...</p>
      ) : dataReady ? (
        <ResumeView
          user={user}
          projects={myProjects}
          experiences={myExperiences}
          courses={myCourses}
          certificates={myCertificates}
          skills={mySkills}
        />
      ) : null}

      <Modal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        title="Enviar currículo por e-mail"
        description="Abriremos seu aplicativo de e-mail padrão com uma mensagem pronta."
        size="sm"
      >
        <form onSubmit={handleEnviarEmail} className="space-y-4">
          <Input
            label="E-mail do destinatário"
            type="email"
            value={destinatario}
            onChange={(e) => setDestinatario(e.target.value)}
            placeholder="nome@empresa.com"
          />
          {emailError && <p className="text-sm text-red-600">{emailError}</p>}
          <p className="text-xs text-ink-soft">
            Dica: baixe o PDF pelo botão "Baixar PDF" e anexe-o manualmente à mensagem que será aberta.
          </p>
          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setEmailModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" icon={Mail}>
              Abrir e-mail
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
