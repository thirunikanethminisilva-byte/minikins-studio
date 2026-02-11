import { useState, useEffect } from 'react';
import { fetchProducts, updateProduct, fetchCategories } from '../../services/supabaseService';
import { Link } from 'react-router-dom';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterCategory, setFilterCategory] = useState('all');
    const [showArchived, setShowArchived] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            setLoading(true);
            const [p, c] = await Promise.all([fetchProducts(true), fetchCategories()]);
            setProducts(p || []);
            setCategories(c || []);
        } catch (error) {
            console.error("Failed to load products", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleArchive = async (id) => {
        const product = products.find(p => p.id === id);
        if (product) {
            await updateProduct(id, { is_active: !product.is_active });
            loadData();
        }
    };

    const filtered = products.filter(p => {
        if (!showArchived && !p.is_active) return false;
        if (filterStatus !== 'all' && p.status !== filterStatus) return false;
        if (filterCategory !== 'all' && p.category?.slug !== filterCategory) return false;
        if (searchTerm && !p.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-medium tracking-tight">Products</h2>
                <Link to="/admin/products/new" className="bg-[#1A1A1A] text-white px-4 py-2 text-sm font-medium hover:bg-[#C27A59] transition-colors rounded-xl">
                    Add Product
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-4 border border-gray-100/50 rounded-xl">
                <input
                    type="text"
                    placeholder="Search title..."
                    className="border-b border-gray-200 py-1.5 px-2 bg-transparent focus:outline-none focus:border-[#C27A59] text-sm min-w-[200px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="border-b border-gray-200 py-1.5 px-2 bg-transparent text-sm focus:outline-none focus:border-[#C27A59]"
                >
                    <option value="all">All Categories</option>
                    {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="border-b border-gray-200 py-1.5 px-2 bg-transparent text-sm focus:outline-none focus:border-[#C27A59]"
                >
                    <option value="all">All Status</option>
                    <option value="available">Available</option>
                    <option value="cleared">Cleared</option>
                    <option value="collected">Collected</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
                    <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="accent-[#C27A59]" />
                    Show Archived
                </label>
            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white border border-gray-100/50 rounded-xl">
                <table className="w-full text-sm text-left">
                    <thead className="text-gray-400 font-medium uppercase tracking-wider text-xs border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3">Image</th>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-center">Unique</th>
                            <th className="px-4 py-3 text-center">Active</th>
                            <th className="px-4 py-3">Sort</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filtered.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-3 w-16">
                                    <div className="w-10 h-10 bg-gray-100 overflow-hidden rounded-lg">
                                        <img src={p.cover_image_url} alt="" className="w-full h-full object-cover" />
                                    </div>
                                </td>
                                <td className="px-4 py-3 font-medium text-[#1A1A1A]">{p.title}</td>
                                <td className="px-4 py-3 text-gray-500">{p.category?.name}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-0.5 text-xs uppercase tracking-wider rounded-lg
                                        ${p.status === 'available' ? 'bg-green-100 text-green-700' : ''}
                                        ${p.status === 'cleared' ? 'bg-gray-100 text-gray-500' : ''}
                                        ${p.status === 'collected' ? 'bg-amber-100 text-amber-700' : ''}
                                    `}>
                                        {p.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {p.is_unique && <span className="w-2 h-2 bg-[#C27A59] rounded-full inline-block" title="Unique Item"></span>}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <span className={`w-2 h-2 rounded-full inline-block ${p.is_active ? 'bg-green-500' : 'bg-red-300'}`}></span>
                                </td>
                                <td className="px-4 py-3 text-gray-400">{p.sort_order}</td>
                                <td className="px-4 py-3 text-right space-x-3">
                                    <Link to={`/admin/products/${p.id}`} className="text-[#C27A59] hover:underline">Edit</Link>
                                    <button
                                        onClick={() => handleArchive(p.id)}
                                        className="text-gray-400 hover:text-[#1A1A1A] transition-colors"
                                    >
                                        {p.is_active ? 'Archive' : 'Restore'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan="8" className="px-4 py-8 text-center text-gray-400">No products found matching filters.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductList;
