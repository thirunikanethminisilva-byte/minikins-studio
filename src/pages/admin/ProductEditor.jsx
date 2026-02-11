import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct, createProduct, updateProduct, fetchCategories, uploadImage } from '../../services/supabaseService';

const ProductEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);

    // Default Empty Product
    const [product, setProduct] = useState({
        title: '',
        slug: '',
        description: '',
        price_cents: 0,
        currency: 'EUR',
        category: '', // will be category_id
        sort_order: 0,
        is_unique: false,
        status: 'available',
        stock_quantity: null,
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
                const cats = await fetchCategories();
                setCategories(cats || []);

                if (id) {
                    const data = await fetchProduct(id);
                    if (data) {
                        // Convert internal cents to display units (Euros) for the UI
                        const displayProduct = {
                            ...data,
                            price_cents: data.price_cents / 100
                        };
                        setProduct(displayProduct);
                    }
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load product or categories.');
            }
        };
        load();
    }, [id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'title' && !id) { // Only auto-slug on create
            const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            setProduct(prev => ({ ...prev, slug }));
        }
    };

    const handleCategoryChange = (e) => {
        const categoryId = e.target.value;
        const cat = categories.find(c => c.id === categoryId);
        setProduct(prev => ({ ...prev, category: cat || null }));
    };

    const handleCoverUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setError('');
        try {
            setUploading(true);
            const path = `cover_${Date.now()}_${file.name}`;
            const url = await uploadImage(file, 'products', path);
            setProduct(prev => ({ ...prev, cover_image_url: url }));
        } catch (err) {
            console.error(err);
            setError('Cover upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleGalleryUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        setError('');
        try {
            setUploading(true);
            const newUrls = [];
            for (const file of files) {
                const path = `gallery_${Date.now()}_${file.name}`;
                const url = await uploadImage(file, 'products', path);
                newUrls.push(url);
            }
            setProduct(prev => ({ ...prev, image_urls: [...(prev.image_urls || []), ...newUrls] }));
        } catch (err) {
            console.error(err);
            setError('Gallery upload failed. Some images may not have been added.');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        setProduct(prev => ({ ...prev, image_urls: prev.image_urls.filter((_, i) => i !== index) }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        setIsSaving(true);
        try {
            // Convert Euros to internal Cents before saving
            const payload = {
                ...product,
                price_cents: Math.round(parseFloat(product.price_cents) * 100)
            };

            if (id) {
                await updateProduct(id, payload);
            } else {
                await createProduct(payload);
            }
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            if (!id) navigate('/admin/products');
        } catch (err) {
            console.error(err);
            if (err.message?.includes('unique constraint')) {
                setError('A product with this slug already exists.');
            } else {
                setError('Failed to save product.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-xl font-medium tracking-tight">{id ? 'Edit Product' : 'New Product'}</h2>

            <form onSubmit={handleSave} className="space-y-6 bg-white p-6 border border-gray-100/50 rounded-xl">
                {error && (
                    <div className="p-4 bg-red-50 text-red-600 text-sm border-l-4 border-red-500">
                        {error}
                    </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Title</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" required name="title" value={product.title} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Slug</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59] text-gray-500" name="slug" value={product.slug} onChange={handleChange} />
                    </div>
                </div>

                <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Description</label>
                    <textarea className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59] min-h-[100px]" name="description" value={product.description || ''} onChange={handleChange} />
                </div>

                {/* Meta */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Price ({product.currency})</label>
                        <input type="number" step="0.01" className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="price_cents" value={product.price_cents} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Currency</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="currency" value={product.currency} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Sort Order</label>
                        <input type="number" className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="sort_order" value={product.sort_order} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Stock Quantity</label>
                        <input type="number" className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="stock_quantity" value={product.stock_quantity || ''} onChange={handleChange} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Category</label>
                        <select className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" value={product.category?.id || ''} onChange={handleCategoryChange}>
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Status</label>
                        <select className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="status" value={product.status} onChange={handleChange}>
                            <option value="available">Available</option>
                            <option value="cleared">Cleared (Sold Out)</option>
                            <option value="collected">Collected</option>
                        </select>
                    </div>
                </div>

                {/* Toggles */}
                <div className="flex gap-8 py-2">
                    <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
                        <input type="checkbox" name="is_unique" checked={product.is_unique} onChange={handleChange} className="accent-[#C27A59]" />
                        Unique Item
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
                        <input type="checkbox" name="is_active" checked={product.is_active} onChange={handleChange} className="accent-[#C27A59]" />
                        Active (Visible)
                    </label>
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
                        <input type="file" accept="image/*" onChange={handleCoverUpload} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-[#1A1A1A] file:text-white hover:file:bg-[#C27A59] transition-colors" />

                        {product.cover_image_url && (
                            <div className="mt-2 w-24 h-24 bg-gray-100 relative group rounded-lg">
                                <img src={product.cover_image_url} alt="cover" className="w-full h-full object-cover" />
                            </div>
                        )}
                    </div>

                    {/* Gallery Upload */}
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Additional Images</label>
                        <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 transition-colors" />

                        <div className="flex flex-wrap gap-2 mt-4">
                            {(product.image_urls || []).map((url, i) => (
                                <div key={i} className="relative group w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                                    <img src={url} alt="" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeImage(i)} className="absolute top-0 right-0 p-1 bg-red-500 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">X</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex justify-between items-center">
                    <button type="button" onClick={() => navigate('/admin/products')} className="text-gray-400 hover:text-[#1A1A1A] transition-colors">Cancel</button>
                    <div className="flex items-center gap-4">
                        {saved && <span className="text-[#C27A59] text-sm animate-pulse">Saved</span>}
                        <button type="submit" disabled={uploading || isSaving} className="bg-[#1A1A1A] text-white px-6 py-2 rounded-sm hover:bg-[#C27A59] transition-colors disabled:opacity-50">
                            {isSaving ? 'Saving...' : 'Save Product'}
                        </button>
                    </div>
                </div>

            </form>
        </div>
    );
};

export default ProductEditor;
