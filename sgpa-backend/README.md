# SGPA — Backend (API REST)

Backend do **SGPA — Sistema de Gestão de Perfis e Experiências Acadêmicas**,
implementado com **Node.js + Express** e **PostgreSQL** para gerenciar perfis,
experiências acadêmicas e profissionais.

## Stack

- Node.js + Express
- PostgreSQL (via `pg`)
- Autenticação: JWT (`jsonwebtoken`) + `bcryptjs` para hash de senha
- Segurança básica: `helmet`, `cors`
- Log de requisições: `morgan`

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env` e ajuste as variáveis (principalmente
   `DATABASE_URL` e `JWT_SECRET`):
   ```bash
   cp .env.example .env
   ```
3. Crie o banco no PostgreSQL e aplique o schema (e as migrações
   incrementais em `src/db/migrations/`, como a coluna de foto de perfil):
   ```bash
   npm run db:migrate
   ```
4. Suba o servidor:
   ```bash
   npm run dev   # com recarregamento automático (nodemon)
   # ou
   npm start
   ```
5. Verifique se está no ar: `GET http://localhost:3000/health`

## Estrutura de pastas

```
src/
  server.js          # ponto de entrada (sobe o servidor HTTP)
  app.js              # configuração do Express (middlewares e rotas)
  config/db.js        # pool de conexão com o PostgreSQL
  db/schema.sql        # schema do banco (DDL)
  db/migrate.js        # script que aplica o schema.sql
  middleware/auth.js    # autenticação (JWT) e autorização por papel
  middleware/errorHandler.js
  utils/jwt.js, validate.js, crudRouter.js
  controllers/         # regras de negócio por entidade
  routes/               # definição das rotas REST por entidade
```

## Papéis de usuário (RBAC)

`aluno` | `professor` | `administrador` | `coordenacao`

- Todo cadastro público (`POST /api/auth/cadastro`) cria o usuário como
  `aluno`. Papéis privilegiados só podem ser atribuídos por um
  administrador já existente, via `PATCH /api/usuarios/:id/papel`.
- Recomenda-se criar o primeiro administrador diretamente no banco (ou via
  um script/seed específico de implantação), já que o sistema não expõe
  endpoint público de auto-cadastro como administrador.

## Funcionalidades e rotas

| Funcionalidade | Rotas |
|---|---|
| Cadastro de usuário | `POST /api/auth/cadastro` |
| Login e sessão | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Perfil, projetos e experiências | `GET/PUT /api/perfil/me`, `GET /api/perfil/me/completo`, `GET /api/perfil/me/dashboard`, `/api/experiencias`, `/api/projetos`, `/api/cursos`, `/api/certificados`, `/api/habilidades` (todas com `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`) |
| Pesquisa de alunos e currículo | `GET /api/busca/alunos`, `GET /api/busca/alunos/:id` (professor/administrador/coordenação), `GET /api/curriculo/me` (aluno) |
| Envio do currículo por e-mail | `POST /api/curriculo/enviar-email` (aluno; requer SMTP configurado, ver `.env.example`) |
| Foto de perfil | `PUT /api/perfil/me/foto` (usuário autenticado, no próprio perfil) |
| Sugestões de perfil e habilidades | `GET /api/ia/sugestoes-perfil`, `GET /api/ia/sugestoes-habilidades` (aluno) |
| Análise de perfil | `GET /api/ia/sugestoes-aluno/:id` (professor/administrador/coordenação, somente leitura) |
| Gerenciamento de usuários | `GET /api/usuarios`, `POST /api/usuarios` (criar), `PATCH /api/usuarios/:id` (nome/e-mail), `PATCH /api/usuarios/:id/papel` (nível de acesso), `PATCH /api/usuarios/:id/status` (ativar/desativar), `DELETE /api/usuarios/:id` (excluir) |

## Integração com o frontend

O `sgpa-frontend` consome esta API (`VITE_API_URL`, padrão
`http://localhost:3000/api`): autenticação JWT, CRUD do aluno, consulta do
professor e administração de usuários. Notificações e histórico de
atividades ainda não existem no backend e continuam locais no navegador.
Cadastro público sempre cria contas de **aluno**; professor/administrador
são criados pelo administrador. Ao subir pela primeira vez, rode
`npm run db:migrate` (aplica `schema.sql` + `migrations/`) e crie o primeiro
administrador direto no banco.

## IA generativa hospedada pelo projeto (Ollama)

| Endpoint | Quem usa | Função |
|---|---|---|
| `GET /api/ia/perfil/analise` | aluno | Resumo, pontos fortes, melhorias e ações recomendadas para o próprio perfil |
| `POST /api/ia/perfil/biografia/melhorar` | aluno | Reescreve a biografia com base nos dados cadastrados; o frontend salva a alteração e oferece desfazer |
| `GET /api/ia/alunos/:id/analise` | professor/admin/coordenação | Guia de acompanhamento com evidências do perfil, perguntas e próximos passos |
| `POST /api/ia/alunos/:id/chat` | professor/admin/coordenação | Chat temporário baseado no perfil de um aluno |
| `POST /api/ia/alunos/:id/perguntar` | professor/admin/coordenação | Compatibilidade com clientes antigos de pergunta única |

O backend usa o Ollama, que pode rodar na mesma máquina do backend durante o
desenvolvimento ou em uma VPS/servidor dedicado na implantação. Instale o
Ollama nesse servidor e baixe o modelo uma vez:

```bash
ollama pull qwen2.5:0.5b
```

Por padrão, o backend chama `http://127.0.0.1:11434`. No Render, configure
`OLLAMA_BASE_URL` para o endereço HTTPS da sua VPS, por exemplo
`https://ollama.seudominio.com`, e mantenha o processo Ollama ativo nela.
Ollama não deve ficar exposto diretamente à internet: use um proxy HTTPS que
exija autenticação Bearer e encaminhe as requisições para
`127.0.0.1:11434`. Configure o mesmo segredo em `OLLAMA_BEARER_TOKEN` no
Render e no proxy.

Esse caminho evita cotas por chamada de um provedor de IA, mas não é
gratuito nem ilimitado: o custo é da VPS e a capacidade/ disponibilidade
dependem dos recursos e da operação dela. Quando o Ollama ficar indisponível,
análise e chat usam o fallback por regras; a melhoria da biografia retorna
erro para tentar novamente depois.

O backend também limita cada usuário a 30 chamadas por hora por padrão
(`IA_LIMITE_POR_HORA`), independentemente do provedor. Esse limite pode ser
ajustado no Render conforme a capacidade da VPS. A geração continua limitada
a 768 tokens por resposta para controlar o tempo e o consumo de recursos da
máquina.

Configuração opcional no `.env`:

```env
OLLAMA_MODEL=qwen2.5:0.5b
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_BEARER_TOKEN=
IA_LOCAL_TIMEOUT_MS=120000
IA_LIMITE_POR_HORA=30
IA_CHAT_MODO_DEMONSTRACAO=false
```

O modelo padrão e os limites de contexto e geração são reduzidos para caber
melhor em máquinas com pouca memória. Em computadores com 4 GB, o modelo pode
responder mais lentamente e com menor qualidade; valide o desempenho no próprio
equipamento. `IA_CHAT_MODO_DEMONSTRACAO=true` desativa o modelo no chat e usa
somente respostas locais por regras.

Cuidados implementados: envio somente dos dados necessários ao Ollama
(sem nome, e-mail, telefone, foto ou links), prompts que proíbem inventar
informação, nota, ranking e comparação entre alunos, validação do JSON
retornado, timeout, limite de uso por usuário/hora e fallback por regras nas
análises e no chat se o Ollama estiver indisponível. A melhoria de biografia
retorna um erro explícito se o modelo não puder ser usado. As sugestões de
perfil e habilidades continuam funcionando sem o modelo.
O chat mantém o histórico apenas na página aberta; cada resposta é gerada
com o perfil atual e até 10 mensagens anteriores. Conversas não são salvas no
banco.
