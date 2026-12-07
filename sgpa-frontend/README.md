# SGPA — Frontend

Interface web do **Sistema de Gestão de Perfis e Experiências Acadêmicas**,
desenvolvida para a disciplina de Análise e Projeto de Sistemas.

O frontend React/TypeScript consome a API REST do projeto para autenticação,
perfil, portfólio acadêmico, consulta de estudantes, currículo e administração.
As telas também incluem dashboard, notificações locais e ferramentas de
orientação com IA.

## Tecnologias

- React 18, TypeScript e Vite
- Tailwind CSS e Lucide React
- React Router
- API REST Node.js/Express e PostgreSQL

## Executar localmente

Instale as dependências e configure a URL da API em `sgpa-frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Inicie o frontend:

```bash
npm install
npm run dev
```

Para validar a distribuição e o código:

```bash
npm run build
npm run lint
```

O backend e o banco PostgreSQL devem estar configurados separadamente. Consulte
[`sgpa-backend/README.md`](../sgpa-backend/README.md) para criar o `.env`, aplicar
as migrações e executar a API. A integração requer as variáveis de ambiente do
backend; não coloque credenciais no frontend.

## Funcionalidades principais

- Cadastro público de estudantes, login, restauração e encerramento de sessão.
- Perfil e gerenciamento de projetos, experiências, cursos, certificados e
  habilidades, com dados persistidos pela API.
- Busca e visualização de perfis de estudantes para papéis autorizados.
- Dashboard, currículo para impressão/exportação e administração de usuários.
- Análises e sugestões de perfil com modelo local Ollama no backend.

Notificações e histórico de atividades ainda são armazenados no navegador; não
representam um histórico compartilhado ou persistido no servidor.

## Rotas de interface

| Tela | Rota |
|---|---|
| Login e cadastro | `/login`, `/cadastro` |
| Dashboard do estudante | `/dashboard` |
| Perfil e configurações | `/perfil`, `/configuracoes` |
| Portfólio | `/projetos`, `/experiencias`, `/cursos`, `/certificados`, `/habilidades` |
| Currículo | `/curriculo` |
| Consulta de estudantes | `/alunos`, `/alunos/:id` |
| Administração | `/admin` |

## Documentação do projeto

- [Documento de Requisitos Ágeis](../docs/requisitos-ageis.md)
- [Apresentação dos requisitos](../docs/apresentacao-requisitos-ageis.html)
- [Histórias de usuário e backlog](../docs/historias-de-usuario.md)
- [Project do SGPA no GitHub](https://github.com/users/maykon117/projects/3)
