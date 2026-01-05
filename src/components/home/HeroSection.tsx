import { Link } from "react-router-dom";
import { ArrowRight, Star, Clock, Shield, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-barbershop.jpg";

const features = [
  {
    icon: Star,
    title: "Qualidade Premium",
    description: "Produtos e técnicas de alto padrão",
  },
  {
    icon: Clock,
    title: "Pontualidade",
    description: "Respeito ao seu tempo",
  },
  {
    icon: Shield,
    title: "Higiene Total",
    description: "Protocolos rigorosos de limpeza",
  },
  {
    icon: Award,
    title: "Profissionais Expert",
    description: "Equipe altamente qualificada",
  },
];

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Elite Barber - Barbearia Premium"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="container mx-auto relative z-10 pt-24 pb-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            {/* Badge */}
            <div className="animate-fade-up opacity-0">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                <Award className="w-4 h-4" />
                Barbearia #1 em São Paulo
              </span>
            </div>

            {/* Headline */}
            <div className="animate-fade-up opacity-0 stagger-1">
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                Estilo e{" "}
                <span className="text-gradient-gold">Elegância</span>
                <br />
                em Cada Corte
              </h1>
            </div>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl animate-fade-up opacity-0 stagger-2">
              Experimente o melhor da barbearia masculina. Profissionais especializados, 
              ambiente sofisticado e atendimento personalizado.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up opacity-0 stagger-3">
              <Link to="/agendar">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  Agendar Agora
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/servicos">
                <Button variant="outline" size="xl" className="w-full sm:w-auto">
                  Ver Serviços
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-6 pt-4 animate-fade-up opacity-0 stagger-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <span className="text-muted-foreground text-sm">
                +2.500 clientes satisfeitos
              </span>
            </div>
          </div>

          {/* Features Cards - Desktop */}
          <div className="hidden lg:grid grid-cols-2 gap-4 animate-fade-up opacity-0 stagger-5">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card p-6 rounded-xl hover:border-primary/30 transition-colors group"
              >
                <div className="w-12 h-12 rounded-lg bg-gold-gradient flex items-center justify-center mb-4 shadow-gold group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Features Cards - Mobile */}
        <div className="grid grid-cols-2 gap-3 mt-12 lg:hidden animate-fade-up opacity-0 stagger-5">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-card p-4 rounded-xl"
            >
              <div className="w-10 h-10 rounded-lg bg-gold-gradient flex items-center justify-center mb-3 shadow-gold">
                <feature.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <h3 className="font-display text-sm font-semibold mb-1">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-xs">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
