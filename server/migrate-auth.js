const pkg = require('pg');
const { Client } = pkg;

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const connectionString = "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require";

async function migrate() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Iniciando migração de autenticação...');

    // Criar tabela de usuários (Unificada para Admin e Clientes)
    await client.query(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT PRIMARY KEY,
        "email" TEXT UNIQUE NOT NULL,
        "password" TEXT NOT NULL,
        "role" TEXT NOT NULL DEFAULT 'client',
        "clientId" TEXT REFERENCES "Client"("id") ON DELETE CASCADE,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('Tabela "User" criada ou já existente.');

    // Adicionar um admin inicial
    const bcrypt = require('bcryptjs');
    const adminEmail = 'admin@elitebarber.com';
    const adminPassHash = bcrypt.hashSync('admin123', 10);
    const adminId = 'admin-001';

    await client.query(`
      INSERT INTO "User" (id, email, password, role)
      VALUES ($1, $2, $3, 'admin')
      ON CONFLICT (email) DO UPDATE 
      SET password = EXCLUDED.password;
    `, [adminId, adminEmail, adminPassHash]);

    console.log('Admin inicial configurado.');
    console.log('Migração concluída com sucesso!');

  } catch (err) {
    console.error('Erro na migração:', err);
  } finally {
    await client.end();
  }
}

migrate();
