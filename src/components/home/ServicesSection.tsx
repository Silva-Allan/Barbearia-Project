import { Link } from "react-router-dom";
import {
  Scissors, Wind, Droplets, Sparkles, ArrowRight, Clock,
  User, Zap, LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useServices } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

const iconMap: Record<string, LucideIcon> = {
  Scissors: Scissors,
  Wind: Wind,
  Droplets: Droplets,
  Sparkles: Sparkles,
  User: User,
  Zap: Zap,
};

export function ServicesSection() {
  const { data: services, isLoading, error } = useServices();

  if (error) return null;

  return (
    <section className="py-20 md:py-28 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto relative">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Nossos Serviços
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Serviços <span className="text-gradient-gold">Premium</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Oferecemos uma gama completa de serviços para o homem moderno que
            valoriza qualidade e cuidado pessoal.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 h-[300px]">
                <Skeleton className="w-14 h-14 rounded-xl mb-6" />
                <Skeleton className="h-6 w-3/4 mb-3" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-6" />
                <div className="flex justify-between items-center pt-4 border-t border-border">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
            ))
          ) : (
            services?.map((service) => {
              const Icon = service.icon && iconMap[service.icon] ? iconMap[service.icon] : Scissors;
              return (
                <div
                  key={service.id}
                  className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:shadow-card gold-glow"
                >
                  <div className="w-14 h-14 rounded-xl bg-gold-gradient flex items-center justify-center mb-6 shadow-gold group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7 text-primary-foreground" />
                  </div>

                  <h3 className="font-display text-xl font-semibold mb-3">
                    {service.title}
                  </h3>

                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                    {service.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <span className="text-2xl font-bold text-gradient-gold">
                        {service.price}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground text-sm">
                      <Clock className="w-4 h-4" />
                      {service.duration}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link to="/servicos">
            <Button variant="outline" size="lg">
              Ver Todos os Serviços
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
