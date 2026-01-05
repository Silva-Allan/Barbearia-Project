import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Save, Building2, Clock, Bell, MapPin } from "lucide-react";

export function AdminSettings() {
    const [loading, setLoading] = useState(false);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            toast.success("Configurações salvas com sucesso!");
        }, 1000);
    };

    return (
        <div className="space-y-6 max-w-4xl">
            <div>
                <h2 className="text-2xl font-display font-bold">Configurações do Sistema</h2>
                <p className="text-muted-foreground">Gerencie o perfil da barbearia e preferências do sistema.</p>
            </div>

            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-primary" />
                            <CardTitle>Perfil da Barbearia</CardTitle>
                        </div>
                        <CardDescription>Informações básicas que aparecem no site e nos agendamentos.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="shop-name">Nome da Barbearia</Label>
                                <Input id="shop-name" defaultValue="Elite Barber" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="shop-phone">Telefone de Contato</Label>
                                <Input id="shop-phone" defaultValue="(11) 99999-9999" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="shop-address">Endereço Completo</Label>
                            <Input id="shop-address" defaultValue="Av. Paulista, 1000 - Bela Vista, São Paulo - SP" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            <CardTitle>Horário de Funcionamento</CardTitle>
                        </div>
                        <CardDescription>Defina os horários em que os clientes podem agendar.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-medium">Segunda a Sexta</p>
                                <p className="text-sm text-muted-foreground">09:00 às 20:00</p>
                            </div>
                            <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-medium">Sábado</p>
                                <p className="text-sm text-muted-foreground">09:00 às 18:00</p>
                            </div>
                            <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-medium">Domingo</p>
                                <p className="text-sm text-muted-foreground">Fechado</p>
                            </div>
                            <Switch />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Bell className="w-5 h-5 text-primary" />
                            <CardTitle>Notificações</CardTitle>
                        </div>
                        <CardDescription>Configure como você e seus clientes recebem lembretes.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="notify-whatsapp">Lembrete via WhatsApp</Label>
                            <Switch id="notify-whatsapp" defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="notify-email">Lembrete via E-mail</Label>
                            <Switch id="notify-email" defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="notify-admin">Notificar Admin em novos agendamentos</Label>
                            <Switch id="notify-admin" defaultChecked />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button onClick={handleSave} disabled={loading} className="bg-gold-gradient text-primary-foreground min-w-[200px]">
                        {loading ? "Salvando..." : <><Save className="w-4 h-4 mr-2" /> Salvar Alterações</>}
                    </Button>
                </div>
            </div>
        </div>
    );
}
