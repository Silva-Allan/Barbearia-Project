import { useState } from "react";
import { Calendar, Filter, Download, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useAppointmentsReport, useAdminStats } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = {
  completed: "hsl(142, 70%, 45%)",
  pending: "hsl(38, 92%, 50%)",
  cancelled: "hsl(0, 62%, 50%)",
  "in-progress": "hsl(210, 100%, 50%)",
};

const statusLabels: Record<string, string> = {
  completed: "Concluído",
  pending: "Pendente",
  cancelled: "Cancelado",
  "in-progress": "Em andamento",
};

export function AppointmentsReport() {
  const [period, setPeriod] = useState("month");
  const { data: reportData, isLoading: loadingReport } = useAppointmentsReport();
  const { data: statsData, isLoading: loadingStats } = useAdminStats();

  if (loadingReport || loadingStats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[400px]" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  // Pre-process data for charts
  const byStatusData = reportData?.byStatus?.map((item: any) => ({
    name: statusLabels[item.name] || item.name,
    value: parseInt(item.value),
    color: statusColors[item.name] || "hsl(var(--primary))"
  })) || [];

  const stats = [
    { title: "Total de Agendamentos", value: statsData?.summary?.appointments.toString(), icon: Calendar },
    { title: "Finalizados", value: byStatusData.find((s: any) => s.name === "Concluído")?.value.toString() || "0", icon: CheckCircle, color: "text-success" },
    { title: "Pendentes", value: byStatusData.find((s: any) => s.name === "Pendente")?.value.toString() || "0", icon: Clock, color: "text-warning" },
    { title: "Cancelados", value: byStatusData.find((s: any) => s.name === "Cancelado")?.value.toString() || "0", icon: XCircle, color: "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Relatório de Agendamentos
          </h2>
          <p className="text-muted-foreground">
            Análise detalhada dos agendamentos (Dados Reais)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2">
        {["week", "month", "quarter", "year"].map((p) => (
          <Button
            key={p}
            variant={period === p ? "default" : "outline"}
            size="sm"
            onClick={() => setPeriod(p)}
          >
            {p === "week" && "Semana"}
            {p === "month" && "Mês"}
            {p === "quarter" && "Trimestre"}
            {p === "year" && "Ano"}
          </Button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`w-5 h-5 ${stat.color || "text-primary"}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Distribution */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Distribuição por Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {byStatusData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* By Professional */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Agendamentos por Profissional
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData?.byProfessional || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="agendamentos"
                    fill="hsl(var(--primary))"
                    radius={[0, 4, 4, 0]}
                    name="Agendamentos"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* By Service */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-display">
            Agendamentos por Serviço
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportData?.byService || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="agendamentos"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  name="Agendamentos"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
