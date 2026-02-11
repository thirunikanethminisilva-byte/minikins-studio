import { useState, useEffect } from 'react';
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../services/supabaseService';

const CategoriesAdmin = () => {
    const [categories, setCategories] = useState([]);
    const [editing, setEditing] = useState(null); // id or null
    const [form, setForm] = useState({ name: '', slug: '', sort_order: 0 });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await fetchCategories();
            setCategories(data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to load categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const resetForm = () => {
        setForm({ name: '', slug: '', sort_order: 0 });
        setError('');
    };

    const handleEdit = (cat) => {
        setEditing(cat.id);
        setForm(cat);
        setError('');
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure? This cannot be undone.")) return;
        try {
            await deleteCategory(id);
            loadData();
        } catch (err) {
            setError(err.message || 'Failed to delete category.');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        setIsSaving(true);
        try {
            if (editing) {
                await updateCategory(editing, form);
            } else {
                await createCategory(form);
            }
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            loadData();
            setEditing(null);
            resetForm();
        } catch (err) {
            console.error(err);
            if (err.message?.includes('unique constraint')) {
                setError('A category with this slug already exists.');
            } else {
                setError('Failed to save category.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (error) setError('');
    };

    return (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">

            {/* List */}
            <div className="space-y-6">
                <h2 className="text-xl font-medium tracking-tight">Categories</h2>
                <div className="space-y-4">
                    {categories.map(c => (
                        <div key={c.id} className="flex justify-between items-center p-4 bg-white border border-gray-100/50 group rounded-xl">
                            <div>
                                <h3 className="font-medium text-[#1A1A1A]">{c.name}</h3>
                                <p className="text-xs text-gray-400">/{c.slug} • Sort: {c.sort_order}</p>
                            </div>
                            <div className="space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(c)} className="text-[#C27A59] hover:underline text-sm">Edit</button>
                                <button onClick={() => handleDelete(c.id)} className="text-gray-400 hover:text-red-400 text-sm">Remove</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white p-6 border border-gray-100/50 h-fit sticky top-6 rounded-xl">
                <h2 className="text-xl font-medium tracking-tight mb-6">{editing ? 'Edit Category' : 'New Category'}</h2>

                {error && (
                    <div className="mb-6 p-3 bg-red-50/50 text-red-600 text-sm border-l-2 border-red-500">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Name</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" required name="name" value={form.name} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Slug</label>
                        <input className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" required name="slug" value={form.slug} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Sort Order</label>
                        <input type="number" className="w-full border-b border-gray-200 py-2 focus:outline-none focus:border-[#C27A59]" name="sort_order" value={form.sort_order} onChange={handleChange} />
                    </div>

                    <div className="pt-4 flex justify-between items-center">
                        <button type="button" onClick={() => { setEditing(null); resetForm(); }} className="text-gray-400 hover:text-[#1A1A1A] transition-colors">Cancel</button>
                        <div className="flex items-center gap-4">
                            {saved && <span className="text-[#C27A59] text-sm animate-pulse">Saved</span>}
                            <button type="submit" disabled={isSaving} className="bg-[#1A1A1A] text-white px-6 py-2 rounded-sm hover:bg-[#C27A59] transition-colors disabled:opacity-50">
                                {isSaving ? 'Saving...' : (editing ? 'Update' : 'Create')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

        </div>
    );
};

export default CategoriesAdmin;
