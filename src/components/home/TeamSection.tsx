import { Link } from "react-router-dom";
import { ArrowRight, Star, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfessionals } from "@/hooks/use-api-data";
import { Skeleton } from "@/components/ui/skeleton";

export function TeamSection() {
  const { data: team, isLoading, error } = useProfessionals();

  if (error) return null;

  return (
    <section className="py-20 md:py-28 bg-card/50 relative overflow-hidden">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Nossa Equipe
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Profissionais de <span className="text-gradient-gold">Elite</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Conheça os mestres por trás de cada corte perfeito.
            Anos de experiência e paixão pelo que fazem.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden h-[450px]">
                <Skeleton className="w-full h-80" />
                <div className="p-6">
                  <Skeleton className="h-6 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-1/3 mb-4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            ))
          ) : (
            team?.map((member) => (
              <div
                key={member.id}
                className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-card"
              >
                {/* Image */}
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />

                  {/* Instagram overlay */}
                  {member.instagram && (
                    <a
                      href={`https://instagram.com/${member.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-primary-foreground"
                      aria-label={`Instagram de ${member.name}`}
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                  )}

                  {/* Rating badge */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur">
                    <Star className="w-4 h-4 fill-primary text-primary" />
                    <span className="text-sm font-medium">{member.rating}</span>
                    <span className="text-xs text-muted-foreground">
                      ({member.reviews})
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-display text-xl font-semibold mb-1">
                    {member.name}
                  </h3>
                  <p className="text-primary font-medium text-sm mb-3">
                    {member.role}
                  </p>
                  <p className="text-muted-foreground text-sm mb-2">
                    {member.experience}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {member.specialty}
                  </p>

                  <Link
                    to={`/agendar?profissional=${member.id}`}
                    className="block mt-6"
                  >
                    <Button variant="outline" className="w-full">
                      Agendar com {member.name.split(" ")[0]}
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link to="/equipe">
            <Button variant="outline" size="lg">
              Conhecer Toda a Equipe
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
