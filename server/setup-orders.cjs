const pkg = require('pg');
const { Pool } = pkg;

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function setup() {
    try {
        console.log('Iniciando criação de tabelas...');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS "ProductOrder" (
                id UUID PRIMARY KEY,
                "clientId" UUID REFERENCES "Client"(id),
                status VARCHAR(20) DEFAULT 'pending',
                total DECIMAL(10,2),
                "createdAt" TIMESTAMP DEFAULT NOW(),
                "updatedAt" TIMESTAMP DEFAULT NOW()
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS "ProductOrderItem" (
                id UUID PRIMARY KEY,
                "orderId" UUID REFERENCES "ProductOrder"(id) ON DELETE CASCADE,
                "productId" UUID REFERENCES "Product"(id),
                quantity INTEGER,
                price DECIMAL(10,2),
                "createdAt" TIMESTAMP DEFAULT NOW()
            )
        `);

        console.log('Tabelas "ProductOrder" e "ProductOrderItem" criadas com sucesso!');
    } catch (e) {
        console.error('Erro ao criar tabelas:', e);
    } finally {
        await pool.end();
    }
}

setup();
