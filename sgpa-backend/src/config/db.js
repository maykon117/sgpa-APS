const { Pool, types } = require('pg');

// Colunas DATE voltam como 'YYYY-MM-DD' (string), evitando deslocamento de
// fuso horario que o objeto Date causaria no frontend.
types.setTypeParser(1082, (valor) => valor);

// Usa DATABASE_URL se definida; caso contrario, usa variaveis PG* padrao do pg.
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : undefined
);

pool.on('error', (err) => {
  // Erros em clientes ociosos do pool nao devem derrubar o processo,
  // mas precisam ser registrados para investigacao (R05 - falhas no banco).
  console.error('Erro inesperado no pool do PostgreSQL:', err);
});

module.exports = pool;
