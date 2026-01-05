const pkg = require('pg');
const { Pool } = pkg;

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function checkOrders() {
    try {
        const orders = await pool.query('SELECT * FROM "ProductOrder"');
        console.log('Pedidos encontrados:');
        console.log(JSON.stringify(orders.rows, null, 2));

        const items = await pool.query('SELECT * FROM "ProductOrderItem"');
        console.log('\nItens dos pedidos:');
        console.log(JSON.stringify(items.rows, null, 2));
    } catch (e) {
        console.error('Erro:', e);
    } finally {
        await pool.end();
    }
}

checkOrders();
