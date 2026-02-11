import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { getSession, isAdmin, signOut } from '../../services/supabaseService';

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                if (location.pathname === '/admin/login') {
                    setLoading(false);
                    return;
                }

                const session = await getSession();
                if (!session) {
                    navigate('/admin/login');
                    setLoading(false);
                    return;
                }

                const hasAccess = await isAdmin(session.user.id);
                setAuthorized(hasAccess);
            } catch (err) {
                console.error("Auth check failed:", err);
                setAuthorized(false);
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, [navigate, location]);

    const handleLogout = async () => {
        await signOut();
        navigate('/admin/login');
    };

    if (location.pathname === '/admin/login') {
        return <Outlet />;
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-[#F7F6F3]">Checking access...</div>;
    }

    if (!authorized) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F6F3] space-y-4">
                <p className="text-[#1A1A1A]">You don't have access to this area.</p>
                <button onClick={handleLogout} className="text-[#C27A59] hover:underline">Log out</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F7F6F3] font-sans text-[#1A1A1A]">
            <header className="px-6 py-6 flex justify-between items-center border-b border-gray-200">
                <div className="flex items-center gap-8">
                    <h1 className="text-lg font-medium tracking-tight">MINIKIN. ADMIN</h1>
                    <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-500">
                        <Link to="/admin" className="hover:text-[#1A1A1A] transition-colors">Overview</Link>
                        <Link to="/admin/products" className="hover:text-[#1A1A1A] transition-colors">Products</Link>
                        <Link to="/admin/categories" className="hover:text-[#1A1A1A] transition-colors">Categories</Link>
                        <Link to="/admin/galleries" className="hover:text-[#1A1A1A] transition-colors">Galleries</Link>
                    </nav>
                </div>
                <div className="flex items-center gap-4 text-sm font-medium">
                    <a href="/" target="_blank" className="hover:text-[#C27A59] transition-colors">View Site</a>
                    <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors">Log out</button>
                </div>
            </header>

            <main className="p-6 max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
