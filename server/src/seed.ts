import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

const professionals = [
    { id: '1', name: 'Carlos Santos', role: 'Barbeiro Master', experience: '15 anos de experiência', specialty: 'Cortes clássicos e barba', image: '/barber1.jpg', rating: 4.9, reviews: 128 },
    { id: '2', name: 'Rafael Costa', role: 'Especialista em Fade', experience: '8 anos de experiência', specialty: 'Cortes modernos e design', image: '/barber2.jpg', rating: 4.8, reviews: 95 },
    { id: '3', name: 'Bruno Oliveira', role: 'Barbeiro e Visagista', experience: '12 anos de experiência', specialty: 'Estilo e simetria facial', image: '/barber3.jpg', rating: 5.0, reviews: 156 }
];

const services = [
    { id: '1', title: 'Corte de Cabelo', description: 'Corte tesoura ou máquina, acabamento perfeito', price: 'R$ 60', duration: '45 min', category: 'Cabelo', icon: 'Scissors' },
    { id: '2', title: 'Barba Completa', description: 'Modelagem, toalha quente e pós-barba', price: 'R$ 45', duration: '30 min', category: 'Barba', icon: 'User' },
    { id: '3', title: 'Combo (Corte + Barba)', description: 'O serviço completo para seu estilo', price: 'R$ 95', duration: '75 min', category: 'Combo', icon: 'Zap' },
    { id: '4', title: 'Sombrancelha', description: 'Design e limpeza das sombrancelhas', price: 'R$ 25', duration: '15 min', category: 'Estética', icon: 'Scissors' }
];

const products = [
    { id: '1', name: 'Pomada Modeladora', description: 'Efeito Matte 150g', price: 'R$ 45,90', image: '/product1.jpg', category: 'Cabelo', stock: 50 },
    { id: '2', name: 'Óleo para Barba', description: 'Hidratação e Brilho 30ml', price: 'R$ 39,90', image: '/product2.jpg', category: 'Barba', stock: 30 },
    { id: '3', name: 'Shampoo Mentolado', description: 'Refrescante 300ml', price: 'R$ 54,90', image: '/product3.jpg', category: 'Cabelo', stock: 25 }
];

async function seed() {
    if (!connectionString) {
        console.error('ERRO: DATABASE_URL não definida no .env');
        return;
    }

    const maskedUrl = connectionString.replace(/:([^@]+)@/, ':****@');
    console.log(`Tentando conectar com: ${maskedUrl}`);

    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log('Iniciando SEED no Supabase...');
        await client.connect();

        // Limpar tabelas (opcional - cuidado)
        // await client.query('DELETE FROM "Appointment"');
        // await client.query('DELETE FROM "Service"');
        // await client.query('DELETE FROM "Professional"');
        // await client.query('DELETE FROM "Product"');

        console.log('Populando Profissionais...');
        for (const p of professionals) {
            await client.query(
                'INSERT INTO "Professional" (id, name, role, experience, specialty, image, rating, reviews, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) ON CONFLICT (id) DO UPDATE SET name = $2',
                [p.id, p.name, p.role, p.experience, p.specialty, p.image, p.rating, p.reviews]
            );
        }

        console.log('Populando Serviços...');
        for (const s of services) {
            await client.query(
                'INSERT INTO "Service" (id, title, description, price, duration, category, icon, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) ON CONFLICT (id) DO UPDATE SET title = $2',
                [s.id, s.title, s.description, s.price, s.duration, s.category, s.icon]
            );
        }

        console.log('Populando Produtos...');
        for (const pr of products) {
            await client.query(
                'INSERT INTO "Product" (id, name, description, price, image, category, stock, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) ON CONFLICT (id) DO UPDATE SET name = $2',
                [pr.id, pr.name, pr.description, pr.price, pr.image, pr.category, pr.stock]
            );
        }

        console.log('SEED finalizado com SUCESSO!');
    } catch (err: any) {
        console.error('ERRO no SEED:', err.message);
    } finally {
        await client.end();
    }
}

seed();
