import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";

type Appointment = {
  id: string;
  date: string;
  time: string;
  status: string;
  professionalName?: string;
  serviceTitle?: string;
};

export default function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const res = await api.get('/appointments/my');
        setAppointments(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchAppointments();
  }, [user]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-32 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="font-display text-3xl font-bold">Meus Agendamentos</h1>

          {loading ? (
            <p>Carregando...</p>
          ) : appointments.length === 0 ? (
            <p className="text-muted-foreground">Você ainda não possui agendamentos.</p>
          ) : (
            appointments.map((a) => (
              <Card key={a.id} className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{a.serviceTitle || 'Serviço'}</span>
                    <span className="text-sm text-muted-foreground">{a.status}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between">
                    <div>
                      <div className="text-sm text-muted-foreground">Profissional</div>
                      <div>{a.professionalName || '—'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Data</div>
                      <div>{a.date ? format(new Date(a.date), 'dd/MM/yyyy') : '—'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Horário</div>
                      <div>{a.time || '—'}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
