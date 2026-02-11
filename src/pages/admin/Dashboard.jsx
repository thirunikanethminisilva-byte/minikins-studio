import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const Dashboard = () => {
    const [stats, setStats] = useState({ products: 0, categories: 0, galleries: 0 });

    useEffect(() => {
        const loadCounts = async () => {
            const { count: products } = await supabase.from('products').select('*', { count: 'exact', head: true });
            const { count: categories } = await supabase.from('categories').select('*', { count: 'exact', head: true });
            const { count: galleries } = await supabase.from('galleries').select('*', { count: 'exact', head: true });

            setStats({
                products: products || 0,
                categories: categories || 0,
                galleries: galleries || 0
            });
        };
        loadCounts();
    }, []);

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-light text-[#1A1A1A]">Welcome back.</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Products', value: stats.products, link: '/admin/products' },
                    { label: 'Categories', value: stats.categories, link: '/admin/categories' },
                    { label: 'Galleries', value: stats.galleries, link: '/admin/galleries' },
                ].map((stat) => (
                    <a key={stat.label} href={stat.link} className="block p-6 bg-white border border-gray-100/50 hover:border-[#C27A59]/30 transition-colors group rounded-xl">
                        <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">{stat.label}</span>
                        <div className="mt-2 text-4xl font-light text-[#1A1A1A] group-hover:text-[#C27A59] transition-colors">{stat.value}</div>
                    </a>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
