'use client';

import { motion } from 'framer-motion';
import { Camera, Image as ImageIcon, Calendar, Filter, Maximize2, Trash2, Layout, Plus, X, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';

interface EvolutionPhoto {
    id: string;
    date: string;
    weight: string;
    type: string;
    url: string;
}

interface PhotosTabProps {
    studentId?: string;
}

export function PhotosTab({ studentId }: PhotosTabProps) {
    const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
    const [photos, setPhotos] = useState<EvolutionPhoto[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCompareOpen, setIsCompareOpen] = useState(false);
    const [zoomedPhoto, setZoomedPhoto] = useState<EvolutionPhoto | null>(null);
    const [typeFilter, setTypeFilter] = useState<string>('Todos');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const parsePhotoDate = (dateStr: string): number => {
        const ts = Date.parse(dateStr);
        return Number.isNaN(ts) ? 0 : ts;
    };

    const formatPhotoDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        if (Number.isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const selectedPhotoObjects = photos
        .filter(p => selectedPhotos.includes(p.id))
        .sort((a, b) => parsePhotoDate(a.date) - parsePhotoDate(b.date));

    const fetchPhotos = useCallback(async () => {
        if (!studentId) {
            setPhotos([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/admin/users/${studentId}/photos`);
            if (!res.ok) throw new Error('Falha ao carregar fotos');
            const data = await res.json();
            setPhotos(Array.isArray(data.photos) ? data.photos : []);
        } catch (err) {
            console.error(err);
            setError('Não foi possível carregar as fotos do aluno.');
            setPhotos([]);
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        void fetchPhotos();
    }, [fetchPhotos]);

    const compressImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
            reader.onload = (event) => {
                const src = event.target?.result as string;
                if (!src) return reject(new Error('Arquivo vazio'));
                const img = new Image();
                img.onerror = () => resolve(src);
                img.onload = () => {
                    const maxDim = 1200;
                    let { width, height } = img;
                    if (width > maxDim || height > maxDim) {
                        if (width > height) {
                            height = Math.round((height * maxDim) / width);
                            width = maxDim;
                        } else {
                            width = Math.round((width * maxDim) / height);
                            height = maxDim;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return resolve(src);
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.82));
                };
                img.src = src;
            };
            reader.readAsDataURL(file);
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && studentId) {
            const file = e.target.files[0];
            setUploading(true);
            setError(null);
            try {
                const base64Url = await compressImage(file);
                const res = await fetch(`/api/admin/users/${studentId}/photos`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: base64Url, type: 'Evolução' }),
                });
                if (!res.ok) throw new Error('Erro ao salvar foto');
                const data = await res.json();
                if (data.photo) {
                    setPhotos(prev => [data.photo, ...prev]);
                }
            } catch (err) {
                console.error(err);
                setError('Não foi possível salvar a foto no banco de dados.');
            } finally {
                setUploading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    const handleDeletePhoto = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!studentId) return;
        setError(null);
        try {
            const res = await fetch(`/api/admin/users/${studentId}/photos?photoId=${encodeURIComponent(id)}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Erro ao excluir foto');
            setPhotos(prev => prev.filter(p => p.id !== id));
            setSelectedPhotos(prev => prev.filter(p => p !== id));
        } catch (err) {
            console.error(err);
            setError('Não foi possível excluir a foto.');
        }
    };

    const togglePhotoSelection = (id: string) => {
        if (selectedPhotos.includes(id)) {
            setSelectedPhotos(selectedPhotos.filter(p => p !== id));
        } else if (selectedPhotos.length < 2) {
            setSelectedPhotos([...selectedPhotos, id]);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                        <ImageIcon className="w-6 h-6 text-primary" />
                        Galeria de Evolução
                    </h3>
                    <p className="text-gray-500 text-sm mt-1">Clique para selecionar e comparar (máx 2)</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {selectedPhotos.length === 2 && (
                        <motion.button 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={() => setIsCompareOpen(true)}
                            className="bg-primary text-black px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 cursor-pointer"
                        >
                            <Layout className="w-5 h-5" />
                            Comparar Agora
                        </motion.button>
                    )}
                    <button
                        type="button"
                        onClick={() => setTypeFilter(prev => prev === 'Todos' ? 'Evolução' : 'Todos')}
                        className="flex items-center gap-2 bg-white/5 border border-white/10 text-gray-300 px-6 py-3 rounded-2xl hover:bg-white/10 transition-all font-bold"
                    >
                        <Filter className="w-5 h-5" />
                        {typeFilter === 'Todos' ? 'Filtrar: Todos' : `Filtro: ${typeFilter}`}
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl">
                    {error}
                </div>
            )}

            {/* Photo Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-12 text-gray-400 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    Carregando fotos...
                </div>
            ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {photos
                    .filter(p => typeFilter === 'Todos' || p.type === typeFilter)
                    .map((photo, i) => {
                    const isSelected = selectedPhotos.includes(photo.id);
                    return (
                        <motion.div
                            key={photo.id}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => togglePhotoSelection(photo.id)}
                            className={`group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer border-2 transition-all duration-300 ${isSelected ? 'border-primary ring-4 ring-primary/20' : 'border-transparent hover:border-white/20'}`}
                        >
                            <img 
                                src={photo.url} 
                                alt={photo.type}
                                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${isSelected ? 'brightness-110' : 'brightness-75 group-hover:brightness-100'}`}
                            />
                            
                            {/* Overlay Info */}
                            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-300 font-bold uppercase tracking-widest mb-1">
                                    <Calendar className="w-3 h-3" />
                                    {formatPhotoDate(photo.date)}
                                </div>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-white text-xs font-black">{photo.type}</p>
                                        <p className="text-primary text-[10px] font-bold">{photo.weight}</p>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setZoomedPhoto(photo);
                                            }}
                                            className="p-1.5 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"
                                        >
                                            <Maximize2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button 
                                            onClick={(e) => handleDeletePhoto(e, photo.id)}
                                            className="p-1.5 bg-red-500/10 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Selection Checkmark */}
                            {isSelected && (
                                <div className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
                                    <div className="w-3 h-3 border-b-2 border-r-2 border-black rotate-45 mb-0.5" />
                                </div>
                            )}
                        </motion.div>
                    );
                })}

                {/* Add Photo UI */}
                <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileSelect}
                />
                <motion.div
                    onClick={() => fileInputRef.current?.click()}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: photos.length * 0.05 }}
                    className="aspect-[3/4] rounded-3xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-3 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group"
                >
                    <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-primary transition-colors">
                        <Plus className="w-8 h-8" />
                    </div>
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">Adicionar</span>
                </motion.div>
            </div>
            )}

            {/* Modal de Comparação */}
            {isCompareOpen && selectedPhotoObjects.length === 2 && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="relative w-full max-w-5xl bg-zinc-950 rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="flex justify-between items-center px-8 py-6 border-b border-white/5">
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                                    <Layout className="w-5 h-5 text-primary" />
                                    Comparação de Evolução
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">Comparando fotos selecionadas do aluno</p>
                            </div>
                            <button 
                                onClick={() => setIsCompareOpen(false)}
                                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Photos Comparison */}
                        <div className="flex-grow p-8 overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                                {selectedPhotoObjects.map((photo, index) => (
                                    <div key={photo.id} className="flex flex-col bg-white/5 rounded-2xl border border-white/5 overflow-hidden">
                                        {/* Label Header */}
                                        <div className="px-5 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center">
                                            <span className="text-[10px] text-primary font-black uppercase tracking-widest">
                                                {index === 0 ? 'Antes' : 'Depois'}
                                            </span>
                                            <span className="text-xs text-gray-400 font-medium">
                                                {photo.type}
                                            </span>
                                        </div>
                                        
                                        {/* Image Container */}
                                        <div className="relative flex-grow min-h-[350px] md:min-h-[450px] bg-black/40 flex items-center justify-center">
                                            <img 
                                                src={photo.url} 
                                                alt={photo.type}
                                                className="w-full h-full max-h-[450px] object-contain"
                                            />
                                        </div>

                                        {/* Photo Stats */}
                                        <div className="p-5 border-t border-white/5 bg-zinc-950/50 flex justify-between items-center">
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Data</p>
                                                <p className="text-white font-black text-sm">{photo.date}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Peso</p>
                                                <p className="text-primary font-black text-sm">{photo.weight}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Zoom da Foto Individual */}
            {zoomedPhoto && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
                    onClick={() => setZoomedPhoto(null)}
                >
                    <div 
                        className="relative max-w-3xl w-full bg-zinc-950 rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center px-6 py-4 border-b border-white/5">
                            <div>
                                <h3 className="text-md font-black text-white tracking-tight">{zoomedPhoto.type}</h3>
                                <p className="text-xs text-gray-400">{zoomedPhoto.date} - {zoomedPhoto.weight}</p>
                            </div>
                            <button 
                                onClick={() => setZoomedPhoto(null)}
                                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        {/* Image */}
                        <div className="p-4 flex items-center justify-center bg-black overflow-hidden max-h-[75vh]">
                            <img 
                                src={zoomedPhoto.url} 
                                alt={zoomedPhoto.type} 
                                className="max-w-full max-h-[70vh] object-contain rounded-xl" 
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
