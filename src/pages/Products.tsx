import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { ShoppingCart, Star, Filter, Trash2, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";

interface CartItem {
    id: string;
    name: string;
    price: string;
    image: string;
    quantity: number;
}

export default function Products() {
    const queryClient = useQueryClient();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);

    const { data: products, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: async () => {
            const { data } = await api.get('/products');
            return data;
        }
    });

    const reservationMutation = useMutation({
        mutationFn: async (orderData: any) => {
            const { data } = await api.post('/orders', orderData);
            return data;
        },
        onSuccess: () => {
            setCart([]);
            setIsCartOpen(false);
            setIsSuccessOpen(true);
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
        onError: (error: any) => {
            const msg = error.response?.data?.details || error.response?.data?.error || "Erro ao realizar reserva";
            toast.error(msg);
        }
    });

    const addToCart = (product: any) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
        toast.success(`${product.name} adicionado ao carrinho`);
    };

    const removeFromCart = (id: string) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const calculateTotal = () => {
        return cart.reduce((acc, item) => {
            const price = parseFloat(item.price.replace('R$ ', '').replace(',', '.'));
            return acc + (price * item.quantity);
        }, 0);
    };

    const handleCheckout = () => {
        const total = calculateTotal();
        const items = cart.map(item => ({
            productId: item.id,
            quantity: item.quantity,
            price: parseFloat(item.price.replace('R$ ', '').replace(',', '.'))
        }));

        reservationMutation.mutate({ items, total });
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            {/* Dynamic Shopping Cart FAB */}
            {cart.length > 0 && (
                <Button
                    className="fixed bottom-8 right-8 z-50 rounded-full h-16 w-16 shadow-2xl pulse-animation bg-primary hover:bg-primary/90"
                    onClick={() => setIsCartOpen(true)}
                >
                    <ShoppingCart className="w-6 h-6" />
                    <span className="absolute -top-2 -right-2 bg-destructive text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center border-2 border-background">
                        {cart.reduce((acc, i) => acc + i.quantity, 0)}
                    </span>
                </Button>
            )}

            <main className="pt-32 pb-20">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
                        <div className="text-left">
                            <h1 className="font-display text-4xl font-bold mb-2">Linha <span className="text-gradient-gold">Professional</span></h1>
                            <p className="text-muted-foreground">Os melhores produtos para manter seu visual em casa.</p>
                        </div>
                        <div className="flex gap-4">
                            <Button variant="outline" size="sm"><Filter className="w-4 h-4 mr-2" /> Filtrar</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {isLoading ? (
                            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)
                        ) : (
                            products?.map((product: any) => (
                                <div key={product.id} className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all hover:shadow-card">
                                    <div className="relative h-64 overflow-hidden bg-muted">
                                        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                                        <div className="absolute top-4 right-4">
                                            <span className="bg-background/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary border border-primary/20">
                                                {product.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-lg">{product.name}</h3>
                                            <div className="flex items-center gap-1 text-primary">
                                                <Star className="w-3 h-3 fill-primary" />
                                                <span className="text-xs font-bold">4.8</span>
                                            </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{product.description}</p>
                                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                                            <span className="text-xl font-bold text-gradient-gold">{product.price}</span>
                                            <Button size="sm" variant="hero" onClick={() => addToCart(product)}>
                                                <ShoppingCart className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>

            {/* Cart Dialog */}
            <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
                <DialogContent className="sm:max-w-[500px] bg-card border-border">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-display font-bold">Minha Reserva</DialogTitle>
                        <DialogDescription>
                            Revise seus produtos antes de confirmar a reserva para retirada.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mt-4">
                        {cart.map((item) => (
                            <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-muted/30 border border-border">
                                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold">{item.name}</h4>
                                        <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.id)}>
                                            <Trash2 className="w-4 h-4 text-destructive" />
                                        </Button>
                                    </div>
                                    <p className="text-primary font-bold">{item.price}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <Button variant="outline" size="sm" className="h-7 w-7 p-0" onClick={() => updateQuantity(item.id, -1)}>-</Button>
                                        <span className="text-sm font-bold">{item.quantity}</span>
                                        <Button variant="outline" size="sm" className="h-7 w-7 p-0" onClick={() => updateQuantity(item.id, 1)}>+</Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {cart.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">Seu carrinho está vazio.</p>
                        )}
                    </div>

                    <div className="border-t border-border mt-6 pt-6 space-y-4">
                        <div className="flex justify-between items-center text-xl font-bold">
                            <span>Total Estimado</span>
                            <span className="text-primary">
                                R$ {calculateTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                        <div className="bg-primary/10 border border-primary/20 p-4 rounded-xl">
                            <p className="text-xs text-primary font-medium text-center">
                                ℹ️ O pagamento é realizado diretamente na barbearia no momento da retirada.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="mt-6">
                        <Button variant="outline" onClick={() => setIsCartOpen(false)} className="w-full sm:w-auto">
                            Continuar Comprando
                        </Button>
                        <Button
                            variant="hero"
                            className="w-full sm:w-auto"
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || reservationMutation.isPending}
                        >
                            {reservationMutation.isPending ? "Processando..." : "Confirmar Reserva"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Success Dialog */}
            <Dialog open={isSuccessOpen} onOpenChange={setIsSuccessOpen}>
                <DialogContent className="sm:max-w-[400px] bg-card border-border text-center">
                    <div className="flex flex-col items-center py-6">
                        <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
                            <CheckCircle2 className="h-10 w-10 text-primary animate-bounce" />
                        </div>
                        <DialogTitle className="text-2xl font-display font-bold mb-2">Reserva Confirmada!</DialogTitle>
                        <DialogDescription className="text-base">
                            Sua reserva foi realizada com sucesso. Seus produtos estarão te esperando na Elite Barber.
                        </DialogDescription>
                        <p className="text-sm text-primary font-bold mt-4">
                            Pagamento apenas presencial.
                        </p>
                        <Button variant="hero" className="mt-8 w-full" onClick={() => setIsSuccessOpen(false)}>
                            Ver Meus Pedidos
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}
