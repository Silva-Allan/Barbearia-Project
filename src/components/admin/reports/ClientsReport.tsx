import { useState } from "react";
import { Users, UserPlus, UserMinus, TrendingUp, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useClientsReport, useAdminStats } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

export function ClientsReport() {
  const [period, setPeriod] = useState("month");
  const { data: reportData, isLoading: loadingReport } = useClientsReport();
  const { data: statsData, isLoading: loadingStats } = useAdminStats();

  if (loadingReport || loadingStats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  const clientGrowth = reportData?.growth || [];
  const topClientsData = reportData?.topClients || [];
  const clientStats = reportData?.stats || { active: 0, newThisMonth: 0, inactive: 0 };

  const stats = [
    {
      title: "Total de Clientes",
      value: statsData?.summary?.clients.toString() || "0",
      change: "+8.6% vs mês anterior",
      icon: Users
    },
    {
      title: "Novos Clientes (Mês)",
      value: clientStats.newThisMonth.toString(),
      change: "Cadastrados este mês",
      icon: UserPlus
    },
    {
      title: "Clientes Ativos",
      value: clientStats.active.toString(),
      change: "Agendamento nos últimos 30 dias",
      icon: TrendingUp
    },
    {
      title: "Clientes Inativos",
      value: clientStats.inactive.toString(),
      change: "Sem visita há 90+ dias",
      icon: UserMinus
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Relatório de Clientes
          </h2>
          <p className="text-muted-foreground">
            Análise da base de clientes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info("Filtros avançados em breve")}>
            <Filter className="w-4 h-4 mr-2" />
            Filtros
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
              <stat.icon className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Client Growth Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-display">
            Crescimento de Clientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={clientGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis
                  yAxisId="left"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="novos"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))" }}
                  name="Novos Clientes"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="total"
                  stroke="hsl(var(--success))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--success))" }}
                  name="Total Acumulado"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Clients Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-display">
            Clientes Mais Frequentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">#</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Cliente</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Visitas</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Gasto Total</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Última Visita</th>
                </tr>
              </thead>
              <tbody>
                {topClientsData.map((client, index) => (
                  <tr key={index} className="border-b border-border/50">
                    <td className="py-4 px-4 text-muted-foreground">{index + 1}</td>
                    <td className="py-4 px-4 font-medium">{client.name}</td>
                    <td className="py-4 px-4">{client.visitas}</td>
                    <td className="py-4 px-4 text-primary font-medium">
                      R$ {parseFloat(client.gasto).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-4 text-muted-foreground">{client.ultimaVisita}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
