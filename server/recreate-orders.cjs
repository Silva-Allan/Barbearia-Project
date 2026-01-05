const pkg = require('pg');
const { Pool } = pkg;

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function recreate() {
    try {
        console.log('Recriando tabelas com tipos corretos...');

        // Drop existing tables
        await pool.query('DROP TABLE IF EXISTS "ProductOrderItem" CASCADE');
        await pool.query('DROP TABLE IF EXISTS "ProductOrder" CASCADE');

        // Create with TEXT instead of UUID
        await pool.query(`
            CREATE TABLE "ProductOrder" (
                id TEXT PRIMARY KEY,
                "clientId" TEXT REFERENCES "Client"(id),
                status VARCHAR(20) DEFAULT 'pending',
                total DECIMAL(10,2),
                "createdAt" TIMESTAMP DEFAULT NOW(),
                "updatedAt" TIMESTAMP DEFAULT NOW()
            )
        `);

        await pool.query(`
            CREATE TABLE "ProductOrderItem" (
                id TEXT PRIMARY KEY,
                "orderId" TEXT REFERENCES "ProductOrder"(id) ON DELETE CASCADE,
                "productId" TEXT REFERENCES "Product"(id),
                quantity INTEGER,
                price DECIMAL(10,2),
                "createdAt" TIMESTAMP DEFAULT NOW()
            )
        `);

        console.log('Tabelas recriadas com sucesso usando TEXT!');
    } catch (e) {
        console.error('Erro ao recriar tabelas:', e);
    } finally {
        await pool.end();
    }
}

recreate();
