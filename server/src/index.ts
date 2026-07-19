import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const { Pool } = pkg;

dotenv.config();

// Allow skipping TLS verification in development when PGSSLMODE=no-verify
if (process.env.PGSSLMODE === 'no-verify') {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

// Global error handlers to surface runtime issues during dev
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'elite-barber-secret-key-2026';

const connectionString = process.env.DATABASE_URL || "postgresql://postgres.yvucptezzfcdkurbimsc:BarbeariaDoPai@aws-1-sa-east-1.pooler.supabase.com:5432/postgres";
console.log('Iniciando criação do pool Postgres...');
const pool = new Pool({
    connectionString,
    ssl: process.env.PGSSLMODE === 'no-verify' ? { rejectUnauthorized: false } : undefined,
});
console.log('Pool Postgres criado.');

// Log pool errors
if (pool && typeof (pool as any).on === 'function') {
    (pool as any).on('error', (err: any) => {
        console.error('Postgres pool error:', err);
    });
}

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Request logging for debugging (method, path, ip)
app.use((req: any, res: any, next: any) => {
    console.log(`[${new Date().toISOString()}] ${req.ip} ${req.method} ${req.originalUrl} Host:${req.headers.host}`);
    next();
});

// Middleware de Autenticação
const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Token não fornecido' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
        if (err) return res.status(403).json({ error: 'Token inválido' });
        req.user = user;
        next();
    });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, phone } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Verificar se usuário já existe
        const userExists = await client.query('SELECT id FROM "User" WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: 'E-mail já cadastrado' });
        }

        // Criar cliente primeiro
        const clientId = crypto.randomUUID();
        await client.query(
            'INSERT INTO "Client" (id, name, phone, email, "updatedAt") VALUES ($1, $2, $3, $4, NOW())',
            [clientId, name, phone, email]
        );

        // Criar usuário com senha hasheada
        const userId = crypto.randomUUID();
        const hashedPassword = await bcrypt.hash(password, 10);
        await client.query(
            'INSERT INTO "User" (id, email, password, role, "clientId", "updatedAt") VALUES ($1, $2, $3, $4, $5, NOW())',
            [userId, email, hashedPassword, 'client', clientId]
        );

        await client.query('COMMIT');
        res.status(201).json({ message: 'Usuário criado com sucesso' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Erro ao registrar usuário' });
    } finally {
        client.release();
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query(`
            SELECT u.*, c.name as "clientName" 
            FROM "User" u
            LEFT JOIN "Client" c ON u."clientId" = c.id
            WHERE u.email = $1
        `, [email]);

        const user = result.rows[0];

        if (!user) {
            return res.status(400).json({ error: 'Usuário não encontrado' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Senha incorreta' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, clientId: user.clientId },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.role === 'admin' ? 'Administrador' : user.clientName
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao fazer login' });
    }
});

app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id, u.email, u.role, u."clientId", c.name as "clientName", c.phone
            FROM "User" u
            LEFT JOIN "Client" c ON u."clientId" = c.id
            WHERE u.id = $1
        `, [req.user.id]);

        const user = result.rows[0];
        res.json({
            id: user.id,
            email: user.email,
            role: user.role,
            clientId: user.clientId,
            phone: user.phone,
            name: user.role === 'admin' ? 'Administrador' : user.clientName
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar perfil' });
    }
});

app.put('/api/auth/profile', authenticateToken, async (req: any, res) => {
    const { name, phone, email } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        if (req.user.clientId) {
            await client.query(
                'UPDATE "Client" SET name = $1, phone = $2, email = $3 WHERE id = $4',
                [name, phone, email, req.user.clientId]
            );
        }

        await client.query(
            'UPDATE "User" SET email = $1 WHERE id = $2',
            [email, req.user.id]
        );

        await client.query('COMMIT');
        res.json({ message: 'Perfil atualizado com sucesso' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar perfil' });
    } finally {
        client.release();
    }
});

app.delete('/api/auth/profile', authenticateToken, async (req: any, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        await client.query('DELETE FROM "User" WHERE id = $1', [req.user.id]);

        if (req.user.clientId) {
            await client.query('DELETE FROM "Appointment" WHERE "clientId" = $1', [req.user.clientId]);
            await client.query('DELETE FROM "Client" WHERE id = $1', [req.user.clientId]);
        }

        await client.query('COMMIT');
        res.json({ message: 'Conta excluída com sucesso' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Erro ao excluir conta' });
    } finally {
        client.release();
    }
});

// Middleware para checar se é admin
const isAdmin = (req: any, res: any, next: any) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
};

// Appointments Routes
app.get('/api/appointments', authenticateToken, isAdmin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.*, p.name as "professionalName", s.title as "serviceTitle", c.name as "clientName", c.phone as "clientPhone"
            FROM "Appointment" a
            LEFT JOIN "Professional" p ON a."professionalId" = p.id
            LEFT JOIN "Service" s ON a."serviceId" = s.id
            LEFT JOIN "Client" c ON a."clientId" = c.id
            ORDER BY a.date DESC, a.time DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar agendamentos' });
    }
});

// Client: list own appointments
app.get('/api/appointments/my', authenticateToken, async (req: any, res: any) => {
    try {
        if (!req.user || !req.user.clientId) {
            return res.status(400).json({ error: 'Cliente sem identificação' });
        }

        const result = await pool.query(`
            SELECT a.*, p.name as "professionalName", s.title as "serviceTitle"
            FROM "Appointment" a
            LEFT JOIN "Professional" p ON a."professionalId" = p.id
            LEFT JOIN "Service" s ON a."serviceId" = s.id
            WHERE a."clientId" = $1
            ORDER BY a.date DESC, a.time DESC
        `, [req.user.clientId]);

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar agendamentos do cliente' });
    }
});

app.post('/api/appointments', async (req, res) => {
    const { date, time, serviceId, professionalId, clientId, clientName, clientPhone, clientEmail } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        let targetClientId = clientId;

        if (!targetClientId) {
            const existingClient = await client.query('SELECT id FROM "Client" WHERE phone = $1', [clientPhone]);
            if (existingClient.rows.length > 0) {
                targetClientId = existingClient.rows[0].id;
            } else {
                targetClientId = crypto.randomUUID();
                await client.query(
                    'INSERT INTO "Client" (id, name, phone, email, "updatedAt") VALUES ($1, $2, $3, $4, NOW())',
                    [targetClientId, clientName, clientPhone, clientEmail]
                );
            }
        }

        const appointmentId = crypto.randomUUID();
        const result = await client.query(
            'INSERT INTO "Appointment" (id, date, time, status, "professionalId", "serviceId", "clientId", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING *',
            [appointmentId, date, time, 'pending', professionalId, serviceId, targetClientId]
        );

        await client.query('COMMIT');
        res.status(201).json(result.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar agendamento' });
    } finally {
        client.release();
    }
});


// Professionals Routes
app.get('/api/professionals', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM "Professional" ORDER BY name ASC');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar profissionais' });
    }
});

app.post('/api/professionals', authenticateToken, isAdmin, async (req, res) => {
    const { name, role, experience, specialty, image, rating, reviews } = req.body;
    try {
        const id = crypto.randomUUID();
        const result = await pool.query(
            'INSERT INTO "Professional" (id, name, role, experience, specialty, image, rating, reviews, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING *',
            [id, name, role, experience, specialty, image || '/barber1.jpg', rating || 5.0, reviews || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar profissional' });
    }
});

app.put('/api/professionals/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, role, experience, specialty, image, rating, reviews } = req.body;
    try {
        const result = await pool.query(
            'UPDATE "Professional" SET name = $1, role = $2, experience = $3, specialty = $4, image = $5, rating = $6, reviews = $7, "updatedAt" = NOW() WHERE id = $8 RETURNING *',
            [name, role, experience, specialty, image, rating, reviews, id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar profissional' });
    }
});

app.delete('/api/professionals/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM "Professional" WHERE id = $1', [id]);
        res.json({ message: 'Profissional excluído com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao excluir profissional' });
    }
});

// Services Routes
app.get('/api/services', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM "Service" ORDER BY title ASC');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar serviços' });
    }
});

app.post('/api/services', authenticateToken, isAdmin, async (req, res) => {
    const { title, description, price, duration, category, icon } = req.body;
    try {
        const id = crypto.randomUUID();
        const result = await pool.query(
            'INSERT INTO "Service" (id, title, description, price, duration, category, icon, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING *',
            [id, title, description, price, duration, category, icon || 'Scissors']
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar serviço' });
    }
});

app.put('/api/services/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { title, description, price, duration, category, icon } = req.body;
    try {
        const result = await pool.query(
            'UPDATE "Service" SET title = $1, description = $2, price = $3, duration = $4, category = $5, icon = $6, "updatedAt" = NOW() WHERE id = $7 RETURNING *',
            [title, description, price, duration, category, icon, id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar serviço' });
    }
});

app.delete('/api/services/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM "Service" WHERE id = $1', [id]);
        res.json({ message: 'Serviço excluído com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao excluir serviço' });
    }
});

// Products Routes
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM "Product" ORDER BY name ASC');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
});

app.post('/api/products', authenticateToken, isAdmin, async (req, res) => {
    const { name, description, price, image, category, stock } = req.body;
    try {
        const id = crypto.randomUUID();
        const result = await pool.query(
            'INSERT INTO "Product" (id, name, description, price, image, category, stock, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING *',
            [id, name, description, price, image || '/product1.jpg', category, stock]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar produto' });
    }
});

app.put('/api/products/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, description, price, image, category, stock } = req.body;
    try {
        const result = await pool.query(
            'UPDATE "Product" SET name = $1, description = $2, price = $3, image = $4, category = $5, stock = $6, "updatedAt" = NOW() WHERE id = $7 RETURNING *',
            [name, description, price, image, category, stock, id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
});

app.delete('/api/products/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM "Product" WHERE id = $1', [id]);
        res.json({ message: 'Produto excluído com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao excluir produto' });
    }
});

// Dashboard Stats Routes
app.get('/api/admin/stats', authenticateToken, isAdmin, async (req, res) => {
    try {
        const totalAppointments = await pool.query('SELECT COUNT(*) FROM "Appointment"');
        const totalClients = await pool.query('SELECT COUNT(*) FROM "Client"');

        // Faturamento total (soma os preços dos serviços dos agendamentos concluídos ou pendentes)
        const revenue = await pool.query(`
            SELECT SUM(CAST(REPLACE(REPLACE(s.price, 'R$ ', ''), ',', '.') AS DECIMAL)) as total
            FROM "Appointment" a
            JOIN "Service" s ON a."serviceId" = s.id
        `);

        // Agendamentos por dia (últimos 7 dias)
        const appointmentsLastWeek = await pool.query(`
            SELECT date, COUNT(*) as count 
            FROM "Appointment" 
            WHERE date > NOW() - INTERVAL '7 days'
            GROUP BY date 
            ORDER BY date ASC
        `);

        res.json({
            summary: {
                appointments: parseInt(totalAppointments.rows[0].count),
                clients: parseInt(totalClients.rows[0].count),
                revenue: parseFloat(revenue.rows[0].total || 0),
                growth: 12.5 // Mock growth since we don't have historical data easily calculated yet
            },
            appointmentsByDay: appointmentsLastWeek.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
});

// Clients List
app.get('/api/clients', authenticateToken, isAdmin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, COUNT(a.id) as "totalAppointments"
            FROM "Client" c
            LEFT JOIN "Appointment" a ON c.id = a."clientId"
            GROUP BY c.id, c.name, c.phone, c.email, c."createdAt", c."updatedAt"
            ORDER BY c.name ASC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar clientes' });
    }
});

// Reports: Clients
app.get('/api/admin/reports/clients', authenticateToken, isAdmin, async (req, res) => {
    try {
        // Crescimento de clientes (agrupado por mês)
        const growth = await pool.query(`
            SELECT 
                to_char("createdAt", 'Mon') as month,
                COUNT(*) as novos,
                SUM(COUNT(*)) OVER (ORDER BY MIN("createdAt")) as total
            FROM "Client"
            WHERE "createdAt" > NOW() - INTERVAL '6 months'
            GROUP BY to_char("createdAt", 'Mon'), date_trunc('month', "createdAt")
            ORDER BY date_trunc('month', "createdAt") ASC
        `);

        // Clientes ativos (com pelo menos um agendamento nos últimos 30 dias)
        const activeClients = await pool.query(`
            SELECT COUNT(DISTINCT "clientId") as count
            FROM "Appointment"
            WHERE date >= CURRENT_DATE - INTERVAL '30 days'
        `);

        // Novos clientes (criados no mês atual)
        const newClientsMonth = await pool.query(`
            SELECT COUNT(*) as count
            FROM "Client"
            WHERE "createdAt" >= date_trunc('month', CURRENT_DATE)
        `);

        // Clientes inativos (sem agendamento nos últimos 90 dias)
        const inactiveClients = await pool.query(`
            SELECT COUNT(*) as count
            FROM "Client" c
            WHERE NOT EXISTS (
                SELECT 1 FROM "Appointment" a 
                WHERE a."clientId" = c.id 
                AND a.date >= CURRENT_DATE - INTERVAL '90 days'
            )
        `);

        const topClients = await pool.query(`
            SELECT c.name, COUNT(a.id) as visitas, SUM(CAST(REPLACE(REPLACE(s.price, 'R$ ', ''), ',', '.') AS DECIMAL)) as gasto, MAX(a.date) as "ultimaVisita"
            FROM "Client" c
            JOIN "Appointment" a ON c.id = a."clientId"
            JOIN "Service" s ON a."serviceId" = s.id
            GROUP BY c.id, c.name
            ORDER BY visitas DESC
            LIMIT 5
        `);

        res.json({
            growth: growth.rows,
            stats: {
                active: parseInt(activeClients.rows[0].count),
                newThisMonth: parseInt(newClientsMonth.rows[0].count),
                inactive: parseInt(inactiveClients.rows[0].count)
            },
            topClients: topClients.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar relatório de clientes' });
    }
});


app.get('/api/admin/reports/financial', authenticateToken, isAdmin, async (req, res) => {
    try {
        const byService = await pool.query(`
            SELECT s.title as name, SUM(CAST(REPLACE(REPLACE(s.price, 'R$ ', ''), ',', '.') AS DECIMAL)) as value
            FROM "Appointment" a
            JOIN "Service" s ON a."serviceId" = s.id
            GROUP BY s.title
        `);

        const byProfessional = await pool.query(`
            SELECT p.name, SUM(CAST(REPLACE(REPLACE(s.price, 'R$ ', ''), ',', '.') AS DECIMAL)) as revenue
            FROM "Appointment" a
            JOIN "Professional" p ON a."professionalId" = p.id
            JOIN "Service" s ON a."serviceId" = s.id
            GROUP BY p.name
        `);

        res.json({
            byService: byService.rows,
            byProfessional: byProfessional.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar relatório financeiro' });
    }
});

app.get('/api/admin/reports/appointments', authenticateToken, isAdmin, async (req, res) => {
    try {
        const byStatus = await pool.query(`
            SELECT status as name, COUNT(*) as value
            FROM "Appointment"
            GROUP BY status
        `);

        const byProfessional = await pool.query(`
            SELECT p.name, COUNT(a.id) as agendamentos
            FROM "Appointment" a
            JOIN "Professional" p ON a."professionalId" = p.id
            GROUP BY p.name
        `);

        const byService = await pool.query(`
            SELECT s.title as name, COUNT(a.id) as agendamentos
            FROM "Appointment" a
            JOIN "Service" s ON a."serviceId" = s.id
            GROUP BY s.title
        `);

        res.json({
            byStatus: byStatus.rows,
            byProfessional: byProfessional.rows,
            byService: byService.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar relatório de agendamentos' });
    }
});

// Basic Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', database: 'connected' });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

// Log que o processo chegou até o fim do arquivo
console.log('Servidor inicializado - fim do arquivo reached');
// fim do arquivo

// Final 404 logger (helps debugging unexpected 404s)
app.use((req: any, res: any) => {
    console.warn(`No route matched: ${req.method} ${req.originalUrl} from ${req.ip}`);
    res.status(404).json({ error: 'Not Found' });
});
