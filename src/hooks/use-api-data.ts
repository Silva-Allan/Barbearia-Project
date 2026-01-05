import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

// Types
export interface Service {
    id: string;
    title: string;
    description: string;
    price: string;
    duration: string;
    category?: string;
    icon?: string;
}

export interface Professional {
    id: string;
    name: string;
    role: string;
    experience: string;
    specialty: string;
    image: string;
    instagram?: string;
    rating: number;
    reviews: number;
}

export interface Appointment {
    id: string;
    date: string;
    time: string;
    status: string;
    professionalId: string;
    serviceId: string;
    clientId: string;
    professionalName?: string;
    serviceTitle?: string;
    clientName?: string;
    clientPhone?: string;
}

// Hooks
export const useServices = () => {
    return useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const { data } = await api.get<Service[]>('/services');
            return data;
        },
    });
};

export const useProfessionals = () => {
    return useQuery({
        queryKey: ['professionals'],
        queryFn: async () => {
            const { data } = await api.get<Professional[]>('/professionals');
            return data;
        },
    });
};

export const useAppointments = () => {
    return useQuery({
        queryKey: ['appointments'],
        queryFn: async () => {
            const { data } = await api.get<Appointment[]>('/appointments');
            return data;
        },
    });
};

export const useCreateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newAppointment: any) => {
            const { data } = await api.post('/appointments', newAppointment);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};

// Products
export interface Product {
    id: string;
    name: string;
    description: string;
    price: string;
    image: string;
    category: string;
    stock: number;
}

export const useProducts = () => {
    return useQuery({
        queryKey: ['products'],
        queryFn: async () => {
            const { data } = await api.get<Product[]>('/products');
            return data;
        },
    });
};

// CRUD Mutations Factory
const createMutation = (key: string, url: string) => {
    const queryClient = useQueryClient();
    return {
        create: useMutation({
            mutationFn: async (item: any) => {
                const { data } = await api.post(url, item);
                return data;
            },
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: [key] });
            },
        }),
        update: useMutation({
            mutationFn: async ({ id, ...item }: any) => {
                const { data } = await api.put(`${url}/${id}`, item);
                return data;
            },
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: [key] });
            },
        }),
        delete: useMutation({
            mutationFn: async (id: string) => {
                const { data } = await api.delete(`${url}/${id}`);
                return data;
            },
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: [key] });
            },
        }),
    };
};

export const useAdminStats = () => {
    return useQuery({
        queryKey: ['admin-stats'],
        queryFn: async () => {
            const { data } = await api.get('/admin/stats');
            return data;
        },
    });
};

export const useFinancialReport = () => {
    return useQuery({
        queryKey: ['financial-report'],
        queryFn: async () => {
            const { data } = await api.get('/admin/reports/financial');
            return data;
        },
    });
};

export const useAppointmentsReport = () => {
    return useQuery({
        queryKey: ['appointments-report'],
        queryFn: async () => {
            const { data } = await api.get('/admin/reports/appointments');
            return data;
        },
    });
};

export const useClients = () => {
    return useQuery({
        queryKey: ['clients'],
        queryFn: async () => {
            const { data } = await api.get('/clients');
            return data;
        },
    });
};

export const useClientsReport = () => {
    return useQuery({
        queryKey: ['clients-report'],
        queryFn: async () => {
            const { data } = await api.get('/admin/reports/clients');
            return data;
        },
    });
};

export const useProductsReport = () => {
    return useQuery({
        queryKey: ['products-report'],
        queryFn: async () => {
            const { data } = await api.get('/admin/reports/products');
            return data;
        },
    });
};

export const useServiceMutations = () => createMutation('services', '/services');
export const useProfessionalMutations = () => createMutation('professionals', '/professionals');
export const useProductMutations = () => createMutation('products', '/products');
