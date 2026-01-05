const pkg = require('pg');
const { Pool } = pkg;
const crypto = require('crypto');

const pool = new Pool({
    connectionString: "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require",
    ssl: {
        rejectUnauthorized: false
    }
});

async function createTestOrder() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Get a client ID
        const clientResult = await client.query('SELECT id FROM "Client" LIMIT 1');
        const clientId = clientResult.rows[0].id;

        // Get a product
        const productResult = await client.query('SELECT id, price FROM "Product" LIMIT 1');
        const product = productResult.rows[0];

        const orderId = crypto.randomUUID();
        const itemId = crypto.randomUUID();
        const price = parseFloat(product.price.replace('R$ ', '').replace(',', '.'));
        const quantity = 2;
        const total = price * quantity;

        // Create order
        await client.query(
            'INSERT INTO "ProductOrder" (id, "clientId", total, status, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, NOW(), NOW())',
            [orderId, clientId, total, 'pending']
        );

        // Create order item
        await client.query(
            'INSERT INTO "ProductOrderItem" (id, "orderId", "productId", quantity, price, "createdAt") VALUES ($1, $2, $3, $4, $5, NOW())',
            [itemId, orderId, product.id, quantity, price]
        );

        await client.query('COMMIT');
        console.log(`Reserva de teste criada com sucesso! ID: ${orderId}`);
        console.log(`Cliente: ${clientId}, Produto: ${product.id}, Total: R$ ${total.toFixed(2)}`);
    } catch (e) {
        await client.query('ROLLBACK');
        console.error('Erro ao criar reserva de teste:', e);
    } finally {
        client.release();
        await pool.end();
    }
}

createTestOrder();
