import { useState } from "react";
import { useProfessionals, useProfessionalMutations, Professional } from "@/hooks/use-api-data";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Edit, Trash2, Plus, Loader2, Star, Upload, Camera } from "lucide-react";
import { toast } from "sonner";

export function AdminProfessionals() {
    const { data: professionals, isLoading } = useProfessionals();
    const { create, update, delete: remove } = useProfessionalMutations();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingProfessional, setEditingProfessional] = useState<Professional | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        role: "",
        experience: "",
        specialty: "",
        image: "/barber1.jpg",
        rating: 5.0,
        reviews: 0
    });

    const handleOpenDialog = (prof?: Professional) => {
        if (prof) {
            setEditingProfessional(prof);
            setFormData({
                name: prof.name,
                role: prof.role,
                experience: prof.experience,
                specialty: prof.specialty,
                image: prof.image,
                rating: prof.rating,
                reviews: prof.reviews
            });
        } else {
            setEditingProfessional(null);
            setFormData({
                name: "",
                role: "",
                experience: "",
                specialty: "",
                image: "/barber1.jpg",
                rating: 5.0,
                reviews: 0
            });
        }
        setIsDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingProfessional) {
                await update.mutateAsync({ id: editingProfessional.id, ...formData });
                toast.success("Profissional atualizado com sucesso!");
            } else {
                await create.mutateAsync(formData);
                toast.success("Profissional criado com sucesso!");
            }
            setIsDialogOpen(false);
        } catch (error) {
            toast.error("Erro ao salvar profissional.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Tem certeza que deseja excluir este profissional?")) return;
        try {
            await remove.mutateAsync(id);
            toast.success("Profissional excluído com sucesso!");
        } catch (error) {
            toast.error("Erro ao excluir profissional.");
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Por favor, selecione apenas arquivos de imagem.');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('A imagem deve ter no máximo 5MB.');
            return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData({ ...formData, image: reader.result as string });
            toast.success('Imagem carregada com sucesso!');
        };
        reader.onerror = () => {
            toast.error('Erro ao carregar imagem.');
        };
        reader.readAsDataURL(file);
    };

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-display font-bold">Gestão de Equipe</h2>
                    <p className="text-muted-foreground">Gerencie os profissionais da barbearia.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-gold-gradient text-primary-foreground" onClick={() => handleOpenDialog()}>
                            <Plus className="w-4 h-4 mr-2" /> Novo Profissional
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle>{editingProfessional ? "Editar Profissional" : "Novo Profissional"}</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nome Completo</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="role">Cargo / Título</Label>
                                    <Input
                                        id="role"
                                        placeholder="Barbeiro Master"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="experience">Experiência</Label>
                                    <Input
                                        id="experience"
                                        placeholder="10 anos de experiência"
                                        value={formData.experience}
                                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="specialty">Especialidade</Label>
                                    <Input
                                        id="specialty"
                                        placeholder="Cortes clássicos e Barba"
                                        value={formData.specialty}
                                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="image">Foto do Profissional</Label>
                                    <div className="space-y-3">
                                        {formData.image && (
                                            <div className="relative w-32 h-32 mx-auto rounded-lg overflow-hidden border-2 border-border">
                                                <img
                                                    src={formData.image}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <label className="flex-1">
                                                <div className="flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                                                    <Upload className="w-4 h-4" />
                                                    <span className="text-sm">Escolher Arquivo</span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                            <label className="flex-1">
                                                <div className="flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                                                    <Camera className="w-4 h-4" />
                                                    <span className="text-sm">Tirar Foto</span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    capture="environment"
                                                    onChange={handleImageUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>
                                        <p className="text-xs text-muted-foreground text-center">
                                            Formatos aceitos: JPG, PNG, WEBP (máx. 5MB)
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="rating">Avaliação (0-5)</Label>
                                        <Input
                                            id="rating"
                                            type="number"
                                            step="0.1"
                                            value={formData.rating}
                                            onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="reviews">Total de Reviews</Label>
                                        <Input
                                            id="reviews"
                                            type="number"
                                            value={formData.reviews}
                                            onChange={(e) => setFormData({ ...formData, reviews: parseInt(e.target.value) })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" className="w-full bg-gold-gradient text-primary-foreground" disabled={create.isPending || update.isPending}>
                                    {(create.isPending || update.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                    {editingProfessional ? "Salvar Alterações" : "Adicionar à Equipe"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Profissional</TableHead>
                            <TableHead>Especialidade</TableHead>
                            <TableHead>Avaliação</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {professionals?.map((prof) => (
                            <TableRow key={prof.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <img src={prof.image} alt={prof.name} className="w-10 h-10 rounded-full bg-muted object-cover" />
                                        <div>
                                            <p className="font-bold">{prof.name}</p>
                                            <p className="text-xs text-muted-foreground">{prof.role}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>{prof.specialty}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                        <span className="font-bold">{prof.rating}</span>
                                        <span className="text-xs text-muted-foreground">({prof.reviews})</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenDialog(prof)}>
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive"
                                            onClick={() => handleDelete(prof.id)}
                                            disabled={remove.isPending}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
