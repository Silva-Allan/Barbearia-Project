import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useServices } from "@/hooks/use-api-data";
import { Scissors, Clock, ArrowRight, Shield, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export default function Services() {
    const { data: services, isLoading } = useServices();

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-32 pb-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-4">Nossos <span className="text-gradient-gold">Serviços</span></h1>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Excelência em cada detalhe. Escolha o serviço ideal para o seu estilo e deixe nossos mestres cuidarem do resto.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {isLoading ? (
                            Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)
                        ) : (
                            services?.map((service) => (
                                <div key={service.id} className="bg-card border border-border p-8 rounded-2xl hover:border-primary/50 transition-all hover:shadow-card gold-glow">
                                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6">
                                        <Scissors className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl font-display font-bold mb-2">{service.title}</h3>
                                    <p className="text-muted-foreground mb-6">{service.description}</p>
                                    <div className="flex items-center justify-between pt-6 border-t border-border">
                                        <span className="text-2xl font-bold text-gradient-gold">{service.price}</span>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            {service.duration}
                                        </div>
                                    </div>
                                    <Link to={`/agendar?servico=${service.id}`} className="block mt-8">
                                        <Button variant="outline" className="w-full">Agendar Agora</Button>
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
