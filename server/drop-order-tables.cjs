const pkg = require('pg');
const { Pool } = pkg;

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function dropTables() {
    try {
        console.log('Removendo tabelas de reservas...');

        await pool.query('DROP TABLE IF EXISTS "ProductOrderItem" CASCADE');
        await pool.query('DROP TABLE IF EXISTS "ProductOrder" CASCADE');

        console.log('Tabelas removidas com sucesso!');
    } catch (e) {
        console.error('Erro ao remover tabelas:', e);
    } finally {
        await pool.end();
    }
}

dropTables();
