import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scissors, LogIn, UserPlus, Lock, Mail, Phone, User } from "lucide-react";

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Form states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                const { data } = await api.post("/auth/login", { email, password });
                login(data.token, data.user);
                toast.success(`Bem-vindo, ${data.user.name}!`);

                if (data.user.role === "admin") {
                    navigate("/admin");
                } else {
                    navigate("/");
                }
            } else {
                await api.post("/auth/register", { name, email, password, phone });
                toast.success("Conta criada! Agora faça o login.");
                setIsLogin(true);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Ocorreu um erro na autenticação.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 flex items-center justify-center p-4 pt-32 pb-20">
                <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-card overflow-hidden relative">
                    {/* Accent decoration */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gold-gradient"></div>

                    <div className="text-center mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-gold-gradient flex items-center justify-center mx-auto mb-4">
                            <Scissors className="w-8 h-8 text-primary-foreground" />
                        </div>
                        <h1 className="font-display text-3xl font-bold">
                            {isLogin ? "Bem-vindo de volta" : "Criar sua conta"}
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            {isLogin
                                ? "Entre para gerenciar seus agendamentos"
                                : "Cadastre-se para aproveitar nossos serviços"}
                        </p>
                    </div>

                    <Tabs defaultValue="client" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-8">
                            <TabsTrigger value="client" onClick={() => { setIsLogin(true); setEmail(""); setPassword(""); }}>Cliente</TabsTrigger>
                            <TabsTrigger value="admin" onClick={() => { setIsLogin(true); setEmail(""); setPassword(""); }}>Admin</TabsTrigger>
                            <TabsTrigger value="register" onClick={() => setIsLogin(false)}>Cadastro</TabsTrigger>
                        </TabsList>

                        <div className="mb-6 text-center">
                            <p className="text-sm text-muted-foreground">
                                {isLogin
                                    ? "Entre com suas credenciais para acessar sua conta"
                                    : "Preencha os campos abaixo para criar sua conta"}
                            </p>
                        </div>

                        <form onSubmit={handleAuth} className="space-y-4">
                            {!isLogin && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Nome Completo</Label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="name"
                                                placeholder="João Silva"
                                                className="pl-10"
                                                required
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Telefone</Label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="phone"
                                                placeholder="(11) 99999-9999"
                                                className="pl-10"
                                                required
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email">E-mail</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="exemplo@email.com"
                                        className="pl-10"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor="password">Senha</Label>
                                    {isLogin && (
                                        <Link to="#" className="text-xs text-primary hover:underline">
                                            Esqueceu a senha?
                                        </Link>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        className="pl-10"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-gold-gradient text-primary-foreground font-bold h-12 mt-4"
                                disabled={loading}
                            >
                                {loading ? (
                                    "Processando..."
                                ) : (
                                    isLogin ? <><LogIn className="w-4 h-4 mr-2" /> Entrar</> : <><UserPlus className="w-4 h-4 mr-2" /> Cadastrar</>
                                )}
                            </Button>
                        </form>
                    </Tabs>
                </div>
            </main>
            <Footer />
        </div>
    );
}
