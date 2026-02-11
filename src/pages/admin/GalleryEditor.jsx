import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchGallery, createGallery, updateGallery, uploadImage } from '../../services/supabaseService';

const GalleryEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [gallery, setGallery] = useState({
        title: '',
        slug: '',
        sort_order: 0,
        insert_after_index: -1, // -1 means top, >0 means after that many products
        is_active: true,
        cover_image_url: '',
        image_urls: []
    });

    const [uploading, setUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                if (id) {
                    const data = await fetchGallery(id);
                    if (data) setGallery(data);
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load gallery.');
            }
        };
        load();
    }, [id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setGallery(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        if (error) setError('');
        if (name === 'title' && !id) {
            const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            setGallery(prev => ({ ...prev, slug }));
        }
    };

    const handleUpload = async (e, isCover = false) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        setError('');
        try {
            setUploading(true);
            if (isCover) {
                const file = files[0];
                const path = `cover_${Date.now()}_${file.name}`;
                const url = await uploadImage(file, 'galleries', path);
                setGallery(prev => ({ ...prev, cover_image_url: url }));
            } else {
                const newUrls = [];
                for (const file of files) {
                    const path = `img_${Date.now()}_${file.name}`;
                    const url = await uploadImage(file, 'galleries', path);
                    newUrls.push(url);
                }
                setGallery(prev => ({ ...prev, image_urls: [...(prev.image_urls || []), ...newUrls] }));
            }
        } catch (err) {
            console.error(err);
            setError('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        setGallery(prev => ({ ...prev, image_urls: prev.image_urls.filter((_, i) => i !== index) }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        setIsSaving(true);
        try {
            if (id) {
                await updateGallery(id, gallery);
            } else {
                await createGallery(gallery);
            }
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            if (!id) navigate('/admin/galleries');
        } catch (err) {
            console.error(err);
            if (err.message?.includes('unique constraint')) {
                setError('A gallery with this slug already exists.');
            } else {
                setError('Failed to save gallery.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-xl font-medium tracking-tight">{id ? 'Edit Gallery' : 'New Gallery'}</h2>

            <form onSubmit={handleSave} className="space-y-6 bg-white p-6 border border-gray-100/50 rounded-xl">
                {error && (
                    <div className="p-4 bg-red-50 text-red-600 text-sm border-l-4 border-red-500">
                        {error}
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Title</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" required name="title" value={gallery.title} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Slug</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59] text-gray-500" name="slug" value={gallery.slug} onChange={handleChange} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Display Position</label>
                        <select
                            name="insert_after_index"
                            value={gallery.insert_after_index}
                            onChange={handleChange}
                            className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59] bg-transparent text-sm"
                        >
                            <option value="-1">At the very top</option>
                            <option value="3">After 3 products</option>
                            <option value="6">After 6 products</option>
                            <option value="9">After 9 products</option>
                            <option value="12">After 12 products</option>
                        </select>
                        <p className="mt-1 text-[10px] text-gray-400 italic">Determines where this gallery appears in the "All" view.</p>
                    </div>
                    <div className="flex items-end py-2">
                        <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
                            <input type="checkbox" name="is_active" checked={gallery.is_active} onChange={handleChange} className="accent-[#C27A59]" />
                            Active (Visible)
                        </label>
                    </div>
                </div>

                {/* Images */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-medium flex justify-between">
                        Images
                        {uploading && <span className="text-xs text-[#C27A59] animate-pulse">Uploading...</span>}
                    </h3>

                    {/* Cover Upload */}
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Cover Image</label>
                        <input type="file" accept="image/*" onChange={(e) => handleUpload(e, true)} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-[#1A1A1A] file:text-white hover:file:bg-[#C27A59] transition-colors" />
                        {gallery.cover_image_url && (
                            <div className="mt-2 w-24 h-24 bg-gray-100 relative group rounded-lg overflow-hidden">
                                <img src={gallery.cover_image_url} alt="cover" className="w-full h-full object-cover" />
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Images List</label>
                        <input type="file" accept="image/*" multiple onChange={(e) => handleUpload(e, false)} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 transition-colors" />

                        <div className="flex flex-wrap gap-2 mt-4">
                            {(gallery.image_urls || []).map((url, i) => (
                                <div key={i} className="relative group w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                                    <img src={url} alt="" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeImage(i)} className="absolute top-0 right-0 p-1 bg-red-500 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">X</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex justify-between items-center">
                    <button type="button" onClick={() => navigate('/admin/galleries')} className="text-gray-400 hover:text-[#1A1A1A] transition-colors">Cancel</button>
                    <div className="flex items-center gap-4">
                        {saved && <span className="text-[#C27A59] text-sm animate-pulse">Saved</span>}
                        <button type="submit" disabled={uploading || isSaving} className="bg-[#1A1A1A] text-white px-6 py-2 rounded-sm hover:bg-[#C27A59] transition-colors disabled:opacity-50">
                            {isSaving ? 'Saving...' : 'Save Gallery'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default GalleryEditor;
