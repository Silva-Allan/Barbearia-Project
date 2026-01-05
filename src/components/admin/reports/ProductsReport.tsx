import { useState } from "react";
import { Package, TrendingUp, AlertTriangle, XCircle, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useProductsReport } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductsReport() {
  const [period, setPeriod] = useState("month");
  const { data: reportData, isLoading } = useProductsReport();

  const productsByCategory = reportData?.byCategory || [];
  const lowStockProducts = reportData?.lowStock || [];
  const outOfStockProducts = reportData?.outOfStock || [];

  if (isLoading) {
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

  const totalVendas = productsByCategory.reduce((acc: number, curr: any) => acc + parseInt(curr.quantidade || 0), 0);
  const faturamentoTotal = productsByCategory.reduce((acc: number, curr: any) => acc + parseFloat(curr.valor || 0), 0);

  const stats = [
    {
      title: "Vendas Realizadas",
      value: totalVendas.toString(),
      change: `${productsByCategory.length} categorias vendidas`,
      icon: TrendingUp
    },
    {
      title: "Estoque Baixo",
      value: lowStockProducts.length.toString(),
      change: "Produtos precisam reposição",
      icon: AlertTriangle,
      color: "text-warning"
    },
    {
      title: "Sem Estoque",
      value: outOfStockProducts.length.toString(),
      change: "Produtos esgotados",
      icon: XCircle,
      color: "text-destructive"
    },
    {
      title: "Faturamento Total",
      value: `R$ ${faturamentoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      change: "Valor de vendas concluídas",
      icon: Package
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Relatório de Vendas de Produtos
          </h2>
          <p className="text-muted-foreground">
            Desempenho de vendas por categoria
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info("Filtros avançados em breve")}>
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
        </div>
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
              <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sales by Category Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-display">
            Quantidade Vendida por Categoria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productsByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="category"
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
                  formatter={(value: any, name: string) => [
                    name === "valor" ? `R$ ${parseFloat(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : value,
                    name === "valor" ? "Faturamento" : "Qtd. Vendida"
                  ]}
                />
                <Bar
                  dataKey="quantidade"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  name="Qtd. Vendida"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Stock Alerts (Prevenção) */}
      <Card className="bg-card border-border border-warning/30">
        <CardHeader>
          <CardTitle className="text-lg font-display flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Alertas de Reposição
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {lowStockProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">Estoque: {product.stock} un.</p>
                </div>
                <Badge variant="outline" className="border-warning text-warning">Baixo</Badge>
              </div>
            ))}
            {outOfStockProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">Esgotado</p>
                </div>
                <Badge variant="destructive">Sem Estoque</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
