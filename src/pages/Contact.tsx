import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Phone, Mail, Clock, Instagram, Send } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Mensagem enviada com sucesso! Em breve entraremos em contato.");
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-32 pb-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Entre em <span className="text-gradient-gold">Contato</span></h1>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Dúvidas, sugestões ou agendamentos especiais? Nossa equipe está pronta para te atender.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
                        {/* Contact Info */}
                        <div className="space-y-8">
                            <div className="bg-card border border-border p-8 rounded-2xl">
                                <h2 className="text-2xl font-display font-bold mb-8">Informações de Contato</h2>

                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <MapPin className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold">Endereço</p>
                                            <p className="text-muted-foreground">Av. Paulista, 1000 - Bela Vista, São Paulo - SP</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <Phone className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold">Telefone</p>
                                            <p className="text-muted-foreground">(11) 99999-9999</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <Mail className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold">E-mail</p>
                                            <p className="text-muted-foreground">contato@elitebarber.com.br</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <Clock className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold">Horário de Funcionamento</p>
                                            <p className="text-muted-foreground">Seg - Sex: 09h às 20h / Sáb: 09h às 18h</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-12 flex gap-4">
                                    <Button variant="outline" size="icon"><Instagram className="w-5 h-5" /></Button>
                                    <Button variant="outline" size="icon"><Mail className="w-5 h-5" /></Button>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="bg-card border border-border p-8 rounded-2xl">
                            <h2 className="text-2xl font-display font-bold mb-8">Envie uma Mensagem</h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Nome</Label>
                                        <Input id="name" placeholder="Seu nome" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">E-mail</Label>
                                        <Input id="email" type="email" placeholder="seu@email.com" required />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Assunto</Label>
                                    <Input id="subject" placeholder="Como podemos ajudar?" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Mensagem</Label>
                                    <Textarea id="message" placeholder="Sua mensagem..." className="min-h-[150px]" required />
                                </div>
                                <Button type="submit" className="w-full bg-gold-gradient text-primary-foreground">
                                    <Send className="w-4 h-4 mr-2" /> Enviar Mensagem
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
