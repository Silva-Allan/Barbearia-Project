import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import {
    Package,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    ExternalLink,
    Phone,
    User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminOrders() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");

    const { data: orders, isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: async () => {
            const { data } = await api.get('/api/admin/orders');
            return data;
        }
    });

    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: string, status: string }) => {
            await api.patch(`/api/admin/orders/${id}/status`, { status });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
            queryClient.invalidateQueries({ queryKey: ['admin-reports-products'] });
            toast.success("Status atualizado com sucesso!");
        },
        onError: () => {
            toast.error("Erro ao atualizar status.");
        }
    });

    const filteredOrders = orders?.filter((order: any) =>
        order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">Pendente</Badge>;
            case 'completed': return <Badge variant="outline" className="bg-success/10 text-success border-success/20">Concluído</Badge>;
            case 'cancelled': return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">Cancelado</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-12 w-full" />
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold">Reservas de Produtos</h2>
                    <p className="text-muted-foreground">Gerencie as solicitações de retirada de produtos.</p>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Buscar por cliente ou ID da reserva..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid gap-4">
                {filteredOrders?.map((order: any) => (
                    <Card key={order.id} className="bg-card border-border overflow-hidden">
                        <CardContent className="p-0">
                            <div className="flex flex-col lg:flex-row">
                                {/* Info Section */}
                                <div className="flex-1 p-6 border-b lg:border-b-0 lg:border-r border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <Package className="w-5 h-5 text-primary" />
                                            <span className="text-sm font-mono text-muted-foreground">#{order.id.slice(0, 8)}</span>
                                        </div>
                                        {getStatusBadge(order.status)}
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                <User className="w-4 h-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-bold leading-none">{order.clientName}</p>
                                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                    <Phone className="w-3 h-3" /> {order.clientPhone}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            <span>{new Date(order.createdAt).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Value & Actions Section */}
                                <div className="w-full lg:w-64 p-6 bg-muted/30 flex flex-col justify-between">
                                    <div>
                                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total</p>
                                        <p className="text-2xl font-bold text-primary">
                                            R$ {parseFloat(order.total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </p>
                                    </div>

                                    <div className="flex gap-2 mt-4">
                                        {order.status === 'pending' && (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    onClick={() => updateStatusMutation.mutate({ id: order.id, status: 'cancelled' })}
                                                    disabled={updateStatusMutation.isPending}
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" /> Cancelar
                                                </Button>
                                                <Button
                                                    variant="hero"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => updateStatusMutation.mutate({ id: order.id, status: 'completed' })}
                                                    disabled={updateStatusMutation.isPending}
                                                >
                                                    <CheckCircle2 className="w-4 h-4 mr-2" /> Concluir
                                                </Button>
                                            </>
                                        )}
                                        {order.status !== 'pending' && (
                                            <Button variant="outline" size="sm" className="w-full" disabled>
                                                Reserva Finalizada
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {filteredOrders?.length === 0 && (
                    <div className="text-center py-12 bg-muted/20 rounded-2xl border border-dashed border-border">
                        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                        <p className="text-muted-foreground">Nenhuma reserva encontrada.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
