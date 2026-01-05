import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useServices, useProfessionals, useCreateAppointment } from "@/hooks/use-api-data";
import { Calendar as CalendarIcon, Clock, User, Scissors, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";

export default function Booking() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const { data: services, isLoading: loadingServices } = useServices();
    const { data: professionals, isLoading: loadingProfessionals } = useProfessionals();
    const createAppointment = useCreateAppointment();

    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [selectedProfessional, setSelectedProfessional] = useState<string | null>(searchParams.get("profissional"));
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [clientInfo, setClientInfo] = useState({
        name: user?.name || "",
        phone: user?.phone || "",
        email: user?.email || ""
    });

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    const handleSubmit = async () => {
        if (!selectedService || !selectedProfessional || !selectedDate || !selectedTime || !clientInfo.name || !clientInfo.phone) {
            toast.error("Por favor, preencha todos os campos.");
            return;
        }

        try {
            await createAppointment.mutateAsync({
                date: selectedDate,
                time: selectedTime,
                serviceId: selectedService,
                professionalId: selectedProfessional,
                clientId: user?.clientId,
                clientName: clientInfo.name,
                clientPhone: clientInfo.phone,
                clientEmail: clientInfo.email,
            });
            toast.success("Agendamento realizado com sucesso!");
            setStep(5); // Success step
        } catch (error) {
            toast.error("Erro ao realizar agendamento. Tente novamente.");
        }
    };

    const times = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"];

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="container mx-auto pt-32 pb-20 px-4">
                <div className="max-w-3xl mx-auto">
                    {/* Progress Steps */}
                    <div className="flex justify-between mb-12 relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2 -z-10" />
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all",
                                    step >= i ? "bg-primary text-primary-foreground scale-110" : "bg-card border-2 border-border text-muted-foreground"
                                )}
                            >
                                {step > i ? <CheckCircle2 className="w-6 h-6" /> : i}
                            </div>
                        ))}
                    </div>

                    <Card className="bg-card border-border shadow-soft">
                        <CardContent className="p-8">
                            {/* Step 1: Select Service */}
                            {step === 1 && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-display font-bold mb-2">Selecione o Serviço</h2>
                                        <p className="text-muted-foreground">O que vamos fazer hoje?</p>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {loadingServices ? (
                                            Array(4).fill(0).map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)
                                        ) : (
                                            services?.map((service) => (
                                                <button
                                                    key={service.id}
                                                    onClick={() => { setSelectedService(service.id); nextStep(); }}
                                                    className={cn(
                                                        "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left group",
                                                        selectedService === service.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                            <Scissors className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold">{service.title}</p>
                                                            <p className="text-xs text-muted-foreground">{service.duration}</p>
                                                        </div>
                                                    </div>
                                                    <span className="font-bold text-primary">{service.price}</span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Select Professional */}
                            {step === 2 && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-display font-bold mb-2">Com quem você quer agendar?</h2>
                                        <p className="text-muted-foreground">Escolha um de nossos especialistas</p>
                                    </div>
                                    <div className="grid sm:grid-cols-3 gap-6">
                                        {loadingProfessionals ? (
                                            Array(3).fill(0).map((_, i) => <div key={i} className="h-40 bg-muted animate-pulse rounded-xl" />)
                                        ) : (
                                            professionals?.map((p) => (
                                                <button
                                                    key={p.id}
                                                    onClick={() => { setSelectedProfessional(p.id); nextStep(); }}
                                                    className={cn(
                                                        "flex flex-col items-center p-6 rounded-xl border-2 transition-all text-center group",
                                                        selectedProfessional === p.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                                                    )}
                                                >
                                                    <div className="w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-border group-hover:border-primary transition-colors">
                                                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <p className="font-bold">{p.name}</p>
                                                    <p className="text-xs text-muted-foreground">{p.role}</p>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                    <Button variant="ghost" onClick={prevStep} className="mt-4"><ChevronLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                                </div>
                            )}

                            {/* Step 3: Select Date and Time */}
                            {step === 3 && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-display font-bold mb-2">Quando?</h2>
                                        <p className="text-muted-foreground">Escolha a melhor data e horário para você</p>
                                    </div>
                                    <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
                                        <div className="border border-border rounded-xl p-4 bg-card">
                                            <Calendar
                                                mode="single"
                                                selected={selectedDate}
                                                onSelect={setSelectedDate}
                                                locale={ptBR}
                                                disabled={(date) => date < new Date() || date.getDay() === 0}
                                            />
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 w-full max-w-[300px]">
                                            {times.map((t) => (
                                                <button
                                                    key={t}
                                                    onClick={() => setSelectedTime(t)}
                                                    className={cn(
                                                        "p-2 text-sm font-medium rounded-lg border transition-all",
                                                        selectedTime === t ? "bg-primary text-primary-foreground border-primary" : "hover:border-primary/50 border-border"
                                                    )}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex justify-between mt-8">
                                        <Button variant="ghost" onClick={prevStep}><ChevronLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                                        <Button onClick={nextStep} disabled={!selectedTime}>Próximo <ChevronRight className="w-4 h-4 ml-2" /></Button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Client Info */}
                            {step === 4 && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-display font-bold mb-2">Quase lá!</h2>
                                        <p className="text-muted-foreground">Confirme seus dados para finalizar</p>
                                    </div>
                                    <div className="space-y-4 max-w-md mx-auto">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Seu Nome Completo</Label>
                                            <Input
                                                id="name"
                                                placeholder="Ex: João Silva"
                                                value={clientInfo.name}
                                                onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Seu Telefone / WhatsApp</Label>
                                            <Input
                                                id="phone"
                                                placeholder="(11) 99999-9999"
                                                value={clientInfo.phone}
                                                onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">E-mail (opcional)</Label>
                                            <Input
                                                id="email"
                                                placeholder="seu@email.com"
                                                value={clientInfo.email}
                                                onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-between mt-8">
                                        <Button variant="ghost" onClick={prevStep}><ChevronLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                                        <Button
                                            onClick={handleSubmit}
                                            disabled={!clientInfo.name || !clientInfo.phone || createAppointment.isPending}
                                            className="bg-gold-gradient text-primary-foreground"
                                        >
                                            {createAppointment.isPending ? "Agendando..." : "Confirmar Agendamento"}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Step 5: Success */}
                            {step === 5 && (
                                <div className="text-center space-y-6 py-12 animate-fade-in">
                                    <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center text-success mx-auto mb-6">
                                        <CheckCircle2 className="w-12 h-12" />
                                    </div>
                                    <h2 className="text-3xl font-display font-bold">Agendado!</h2>
                                    <p className="text-muted-foreground max-w-md mx-auto">
                                        Tudo certo, <strong>{clientInfo.name.split(" ")[0]}</strong>! Seu agendamento foi realizado e confirmado. Te esperamos lá!
                                    </p>
                                    <div className="pt-8">
                                        <Button onClick={() => navigate("/")} variant="outline">Voltar para a Home</Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}
