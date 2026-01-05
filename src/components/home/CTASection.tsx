import { Link } from "react-router-dom";
import { Calendar, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-20 md:py-28 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto relative">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Calendar className="w-4 h-4" />
            Agende Agora
          </span>

          {/* Headline */}
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Pronto para Transformar seu{" "}
            <span className="text-gradient-gold">Visual</span>?
          </h2>

          {/* Description */}
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Não deixe para depois. Agende seu horário agora e experimente 
            o melhor em cuidado masculino. Primeira visita com 10% de desconto.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/agendar">
              <Button variant="hero" size="xl">
                Agendar Online
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <a href="tel:+5511999999999">
              <Button variant="glass" size="xl">
                <Phone className="w-5 h-5 mr-2" />
                (11) 99999-9999
              </Button>
            </a>
          </div>

          {/* Trust text */}
          <p className="text-sm text-muted-foreground mt-8">
            ✓ Agendamento gratuito • ✓ Cancelamento flexível • ✓ Confirmação por WhatsApp
          </p>
        </div>
      </div>
    </section>
  );
}
