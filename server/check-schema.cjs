const pkg = require('pg');
const { Pool } = pkg;
const fs = require('fs');

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function check() {
    try {
        const res = await pool.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name IN ('Client', 'Product', 'ProductOrder', 'ProductOrderItem')
            ORDER BY table_name, column_name
        `);
        fs.writeFileSync('schema-info.json', JSON.stringify(res.rows, null, 2));
        console.log('Informações salvas em schema-info.json');
    } catch (e) {
        console.error('Erro ao verificar:', e);
    } finally {
        await pool.end();
    }
}

check();
