import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useProfessionals } from "@/hooks/use-api-data";
import { Star, Instagram, ArrowRight, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export default function Team() {
    const { data: team, isLoading } = useProfessionals();

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-32 pb-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-4">Nossa <span className="text-gradient-gold">Equipe</span></h1>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Mestres da arte da barbearia. Conheça os profissionais que transformam seu visual com precisão e estilo.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {isLoading ? (
                            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-[500px] rounded-2xl" />)
                        ) : (
                            team?.map((member) => (
                                <div key={member.id} className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all hover:shadow-card">
                                    <div className="relative h-96">
                                        <img src={member.image} alt={member.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
                                        <div className="absolute bottom-6 left-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur">
                                            <Star className="w-4 h-4 fill-primary text-primary" />
                                            <span className="text-sm font-bold">{member.rating}</span>
                                            <span className="text-xs text-muted-foreground">({member.reviews} avaliações)</span>
                                        </div>
                                    </div>
                                    <div className="p-8">
                                        <span className="text-primary font-medium text-sm uppercase tracking-wider">{member.role}</span>
                                        <h3 className="text-2xl font-display font-bold mt-1 mb-4">{member.name}</h3>
                                        <div className="space-y-4 mb-8">
                                            <div className="flex items-start gap-3">
                                                <Award className="w-5 h-5 text-primary shrink-0" />
                                                <p className="text-sm text-muted-foreground">{member.experience}</p>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Star className="w-5 h-5 text-primary shrink-0" />
                                                <p className="text-sm text-muted-foreground">{member.specialty}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <Link to={`/agendar?profissional=${member.id}`} className="flex-1">
                                                <Button className="w-full">Agendar Agora</Button>
                                            </Link>
                                            {member.instagram && (
                                                <Button variant="outline" size="icon">
                                                    <Instagram className="w-5 h-5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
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
