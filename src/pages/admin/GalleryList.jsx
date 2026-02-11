import { useState, useEffect } from 'react';
import { fetchGalleries, updateGallery } from '../../services/supabaseService';
import { Link } from 'react-router-dom';

const GalleryList = () => {
    const [galleries, setGalleries] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await fetchGalleries(true);
            setGalleries(data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleToggleActive = async (g) => {
        await updateGallery(g.id, { is_active: !g.is_active });
        loadData();
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-medium tracking-tight">Galleries</h2>
                <Link to="/admin/galleries/new" className="bg-[#1A1A1A] text-white px-4 py-2 text-sm font-medium hover:bg-[#C27A59] transition-colors rounded-xl">
                    Add Gallery
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleries.map(g => (
                    <div key={g.id} className="group bg-white border border-gray-100/50 hover:border-[#C27A59]/30 transition-colors rounded-xl overflow-hidden">
                        <div className="aspect-square bg-gray-100 overflow-hidden relative">
                            <img src={g.cover_image_url} alt={g.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            <div className="absolute top-2 right-2 flex gap-2">
                                <span className={`px-2 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg ${g.is_active ? 'bg-green-500/80 text-white' : 'bg-red-500/80 text-white'}`}>
                                    {g.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="flex justify-between items-start">
                                <h3 className="font-medium text-[#1A1A1A]">{g.title}</h3>
                                <div className="text-[10px] uppercase tracking-wider text-[#C27A59] font-bold">
                                    {g.insert_after_index < 0 ? 'At Top' : `After ${g.insert_after_index} Products`}
                                </div>
                            </div>
                            <div className="text-xs text-gray-400">{(g.image_urls || []).length} Images</div>

                            <div className="pt-4 flex justify-between items-center border-t border-gray-50 mt-4">
                                <Link to={`/admin/galleries/${g.id}`} className="text-[#C27A59] hover:underline text-sm font-medium">Edit</Link>
                                <button onClick={() => handleToggleActive(g)} className="text-gray-400 hover:text-[#1A1A1A] text-xs uppercase tracking-wider">
                                    {g.is_active ? 'Archive' : 'Restore'}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GalleryList;
