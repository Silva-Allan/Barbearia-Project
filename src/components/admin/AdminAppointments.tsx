import { useState, useMemo } from "react";
import {
    useAppointments,
    useServices,
    useProfessionals
} from "@/hooks/use-api-data";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, isToday, isWithinInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, XCircle, AlertCircle, Filter } from "lucide-react";

const statusConfig = {
    completed: { label: "Concluído", color: "bg-success/20 text-success border-success/20", icon: CheckCircle2 },
    "in-progress": { label: "Andamento", color: "bg-warning/20 text-warning border-warning/20", icon: Clock },
    pending: { label: "Pendente", color: "bg-muted text-muted-foreground border-border", icon: AlertCircle },
    cancelled: { label: "Cancelado", color: "bg-destructive/20 text-destructive border-destructive/20", icon: XCircle },
};

export function AdminAppointments() {
    const { data: appointments, isLoading } = useAppointments();
    const [filter, setFilter] = useState<'today' | 'week' | 'month' | 'all'>('all');

    const filteredAppointments = useMemo(() => {
        if (!appointments) return [];

        const now = new Date();
        return appointments.filter(app => {
            const appDate = parseISO(app.date);

            if (filter === 'today') return isToday(appDate);
            if (filter === 'week') return isWithinInterval(appDate, { start: startOfWeek(now), end: endOfWeek(now) });
            if (filter === 'month') return isWithinInterval(appDate, { start: startOfMonth(now), end: endOfMonth(now) });
            return true;
        });
    }, [appointments, filter]);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-display font-bold">Gestão de Agendamentos</h2>
                    <p className="text-muted-foreground">Visualize e gerencie todos os horários marcados.</p>
                </div>
                <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg border border-border self-start">
                    <Button
                        variant={filter === 'today' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setFilter('today')}
                        className="h-8"
                    >
                        Hoje
                    </Button>
                    <Button
                        variant={filter === 'week' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setFilter('week')}
                        className="h-8"
                    >
                        Semana
                    </Button>
                    <Button
                        variant={filter === 'month' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setFilter('month')}
                        className="h-8"
                    >
                        Mês
                    </Button>
                    <Button
                        variant={filter === 'all' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setFilter('all')}
                        className="h-8"
                    >
                        Tudo
                    </Button>
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data / Hora</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Serviço</TableHead>
                            <TableHead>Profissional</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredAppointments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                    Nenhum agendamento encontrado.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredAppointments.map((appointment) => {
                                const status = statusConfig[appointment.status as keyof typeof statusConfig] || statusConfig.pending;
                                const StatusIcon = status.icon;

                                return (
                                    <TableRow key={appointment.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <span>{format(new Date(appointment.date), "dd/MM/yyyy", { locale: ptBR })}</span>
                                                <span className="text-xs text-muted-foreground">{appointment.time}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-bold">{appointment.clientName}</span>
                                                <span className="text-xs text-muted-foreground">{appointment.clientPhone}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{appointment.serviceTitle}</TableCell>
                                        <TableCell>{appointment.professionalName}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={status.color}>
                                                <StatusIcon className="w-3 h-3 mr-1" />
                                                {status.label}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
                {filteredAppointments.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
                        Nenhum agendamento encontrado.
                    </div>
                ) : (
                    filteredAppointments.map((appointment) => {
                        const status = statusConfig[appointment.status as keyof typeof statusConfig] || statusConfig.pending;
                        const StatusIcon = status.icon;

                        return (
                            <div key={appointment.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-bold text-sm">{appointment.clientName}</p>
                                        <p className="text-xs text-muted-foreground">{appointment.clientPhone}</p>
                                    </div>
                                    <Badge variant="outline" className={status.color}>
                                        <StatusIcon className="w-3 h-3 mr-1" />
                                        {status.label}
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Data / Hora</p>
                                        <p className="font-medium">{format(new Date(appointment.date), "dd/MM/yyyy", { locale: ptBR })}</p>
                                        <p className="text-xs">{appointment.time}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Profissional</p>
                                        <p className="font-medium">{appointment.professionalName}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Serviço</p>
                                    <p className="font-medium text-sm">{appointment.serviceTitle}</p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
