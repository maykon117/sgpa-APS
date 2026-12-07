/**
 * Script simples de migracao:
 *  1) executa src/db/schema.sql (baseline, idempotente — CREATE TABLE IF NOT EXISTS)
 *  2) executa, em ordem, cada arquivo .sql dentro de src/db/migrations/
 *     (alteracoes aditivas sobre o schema, ex.: novas colunas)
 * Uso: npm run db:migrate
 *
 * Seguro para rodar mais de uma vez: todas as instrucoes usam
 * IF NOT EXISTS, entao dados ja existentes nunca sao apagados/recriados.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function aplicarArquivo(caminho, rotulo) {
  const sql = fs.readFileSync(caminho, 'utf8');
  console.log(`Aplicando ${rotulo}...`);
  await pool.query(sql);
}

async function migrate() {
  try {
    await aplicarArquivo(path.join(__dirname, 'schema.sql'), 'schema.sql');

    const migrationsDir = path.join(__dirname, 'migrations');
    if (fs.existsSync(migrationsDir)) {
      const arquivos = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort(); // nomes prefixados com numero (001_, 002_, ...) garantem a ordem

      for (const arquivo of arquivos) {
        await aplicarArquivo(path.join(migrationsDir, arquivo), `migrations/${arquivo}`);
      }
    }

    console.log('Migracao concluida com sucesso.');
  } catch (err) {
    console.error('Erro ao aplicar migracao:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
