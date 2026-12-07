import { Certificate, Course, Experience, Project, Skill, User } from '@/types';
import { experienceTypeLabel, formatDate, skillLevelLabel } from '@/utils/format';

export interface ResumeExportInput {
  user: User;
  experiences: Experience[];
  projects: Project[];
  courses: Course[];
  certificates: Certificate[];
  skills: Skill[];
}

function nomeArquivo(nome: string) {
  const slug = nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `curriculo-${slug || 'aluno'}`;
}

interface PdfBlock {
  text: string;
  fontSize: number;
  bold?: boolean;
  color?: [number, number, number];
  gapAfter?: number;
}

const MUTED_TEXT: [number, number, number] = [71, 85, 105];
const PRIMARY_TEXT: [number, number, number] = [30, 64, 125];

export async function baixarCurriculoPdf(input: ResumeExportInput) {
  const { jsPDF } = await import('jspdf');
  const { user, experiences, projects, courses, certificates, skills } = input;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 17;
  const contentWidth = pageWidth - margin * 2;
  const pageBottom = pageHeight - margin;
  let y = margin;

  const lineHeight = (fontSize: number) => fontSize * 0.48;
  const addPageIfNeeded = (height: number) => {
    if (y + height > pageBottom) {
      pdf.addPage();
      y = margin;
    }
  };

  const addText = (block: PdfBlock) => {
    if (!block.text.trim()) return;

    const fontSize = block.fontSize;
    const lines = pdf.splitTextToSize(block.text, contentWidth);
    pdf.setFont('helvetica', block.bold ? 'bold' : 'normal');
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...(block.color ?? [35, 42, 52]));

    for (const line of lines) {
      addPageIfNeeded(lineHeight(fontSize));
      pdf.text(line, margin, y);
      y += lineHeight(fontSize);
    }
    y += block.gapAfter ?? 1.5;
  };

  const addEntry = (blocks: PdfBlock[]) => {
    const estimatedHeight = blocks.reduce((height, block) => {
      const lineCount = pdf.splitTextToSize(block.text, contentWidth).length;
      return height + lineCount * lineHeight(block.fontSize) + (block.gapAfter ?? 1.5);
    }, 2);

    if (estimatedHeight < pageHeight - margin * 2) {
      addPageIfNeeded(estimatedHeight);
    }
    blocks.forEach(addText);
    y += 1;
  };

  const addSection = (title: string) => {
    addPageIfNeeded(12);
    y += 2;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(30, 64, 125);
    pdf.text(title.toUpperCase(), margin, y);
    y += 2;
    pdf.setDrawColor(203, 213, 225);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);
  pdf.setTextColor(15, 23, 42);
  addText({ text: user.name, fontSize: 22, bold: true, gapAfter: 1 });
  if (user.course) {
    addText({ text: user.course, fontSize: 12, bold: true, color: [30, 64, 125], gapAfter: 1 });
  }

  const contacts = [
    user.email,
    user.phone,
    user.location,
    user.registration ? `Matr\u00edcula: ${user.registration}` : '',
    user.linkedin,
    user.github,
  ].filter(Boolean);
  if (contacts.length) {
    addText({ text: contacts.join(' | '), fontSize: 9, color: [71, 85, 105], gapAfter: 2 });
  }

  if (user.bio) {
    addSection('Resumo profissional');
    addText({ text: user.bio, fontSize: 10 });
  }

  if (user.course || user.institution || user.semester) {
    addSection('Formação acadêmica');
    addEntry([
      { text: user.course || 'Formação acadêmica', fontSize: 10, bold: true, gapAfter: 1 },
      ...(user.institution ? [{ text: user.institution, fontSize: 9, color: MUTED_TEXT, gapAfter: 1 }] : []),
      ...(user.semester ? [{ text: `${user.semester}º semestre em andamento`, fontSize: 9, color: MUTED_TEXT }] : []),
    ]);
  }

  if (experiences.length) {
    addSection('Experiências');
    for (const experience of experiences) {
      addEntry([
        { text: `${experience.role} | ${experience.institution}`, fontSize: 10, bold: true, gapAfter: 1 },
        {
          text: `${experienceTypeLabel(experience.type)} | ${formatDate(experience.startDate)} - ${formatDate(experience.endDate)}`,
          fontSize: 8.5,
          color: MUTED_TEXT,
          gapAfter: 1,
        },
        { text: experience.description, fontSize: 9.5, gapAfter: 1 },
      ]);
    }
  }

  if (projects.length) {
    addSection('Projetos');
    for (const project of projects) {
      const links = [project.projectUrl, project.githubUrl].filter(Boolean).join(' | ');
      addEntry([
        { text: project.name, fontSize: 10, bold: true, gapAfter: 1 },
        { text: project.description, fontSize: 9.5, gapAfter: 1 },
        ...(project.technologies.length
          ? [{ text: `Tecnologias: ${project.technologies.join(', ')}`, fontSize: 8.5, color: PRIMARY_TEXT, gapAfter: 1 }]
          : []),
        ...(links ? [{ text: `Links: ${links}`, fontSize: 8.5, color: MUTED_TEXT }] : []),
      ]);
    }
  }

  if (skills.length) {
    addSection('Habilidades');
    addText({
      text: skills.map((skill) => `${skill.name} (${skillLevelLabel(skill.level)})`).join(' | '),
      fontSize: 9.5,
    });
  }

  if (courses.length) {
    addSection('Cursos');
    for (const course of courses) {
      addEntry([
        { text: `${course.name} | ${course.institution}`, fontSize: 9.5, bold: true, gapAfter: 1 },
        {
          text: `${formatDate(course.completionDate)} | ${course.workload}h`,
          fontSize: 8.5,
          color: MUTED_TEXT,
          gapAfter: course.description ? 1 : 0,
        },
        ...(course.description ? [{ text: course.description, fontSize: 9 }] : []),
      ]);
    }
  }

  if (certificates.length) {
    addSection('Certificados');
    for (const certificate of certificates) {
      addEntry([
        { text: `${certificate.name} | ${certificate.institution}`, fontSize: 9.5, bold: true, gapAfter: 1 },
        { text: formatDate(certificate.date), fontSize: 8.5, color: MUTED_TEXT, gapAfter: certificate.code || certificate.url ? 1 : 0 },
        ...(certificate.code ? [{ text: `Código: ${certificate.code}`, fontSize: 8.5, color: MUTED_TEXT, gapAfter: certificate.url ? 1 : 0 }] : []),
        ...(certificate.url ? [{ text: `Comprovante: ${certificate.url}`, fontSize: 8.5, color: MUTED_TEXT }] : []),
      ]);
    }
  }

  const totalPages = pdf.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    pdf.setPage(page);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`${page} / ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  pdf.save(`${nomeArquivo(user.name)}.pdf`);
}
