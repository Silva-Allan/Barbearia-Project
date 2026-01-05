import { useState } from "react";
import { DollarSign, TrendingUp, ArrowUp, ArrowDown, Filter, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useFinancialReport, useAdminStats } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

export function FinancialReport() {
  const [period, setPeriod] = useState("month");
  const { data: financialData, isLoading: loadingFinancial } = useFinancialReport();
  const { data: statsData, isLoading: loadingStats } = useAdminStats();

  if (loadingFinancial || loadingStats) {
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

  const stats = [
    {
      title: "Faturamento Total",
      value: `R$ ${statsData?.summary?.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign
    },
    {
      title: "Ticket Médio",
      value: `R$ ${(statsData?.summary?.revenue / (statsData?.summary?.appointments || 1)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      change: "+5%",
      trend: "up",
      icon: TrendingUp
    },
    {
      title: "Agendamentos",
      value: statsData?.summary?.appointments.toString(),
      change: "Realizados",
      trend: "up",
      icon: ArrowUp
    },
    {
      title: "Crescimento",
      value: `${statsData?.summary?.growth}%`,
      change: "vs mês anterior",
      trend: "up",
      icon: TrendingUp
    },
  ];

  // Helper to calculate percentages for professionals
  const totalRevenue = financialData?.byProfessional?.reduce((acc: number, curr: any) => acc + parseFloat(curr.revenue), 0) || 1;
  const professionalStats = financialData?.byProfessional?.map((prof: any) => ({
    ...prof,
    revenueValue: parseFloat(prof.revenue),
    percentage: ((parseFloat(prof.revenue) / totalRevenue) * 100).toFixed(1)
  })) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Relatório Financeiro
          </h2>
          <p className="text-muted-foreground">
            Análise de faturamento e receitas (Dados Reais)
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
              <stat.icon className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-success flex items-center gap-1 mt-1">
                {stat.trend === "up" ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* By Service */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Faturamento por Serviço
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialData?.byService || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(value) => `R$ ${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`R$ ${value.toLocaleString()}`, "Faturamento"]}
                  />
                  <Bar
                    dataKey="value"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                    name="Faturamento"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* By Professional */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Faturamento por Profissional
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {professionalStats.map((prof: any, index: number) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{prof.name}</span>
                    <span className="text-sm text-muted-foreground">
                      R$ {prof.revenueValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ({prof.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold-gradient rounded-full transition-all duration-500"
                      style={{ width: `${prof.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
