import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signIn } from '../../services/supabaseService';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { error } = await signIn(email, password);
            if (error) throw error;
            navigate('/admin');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6F3]">
            <form onSubmit={handleSubmit} className="w-full max-w-sm px-6 space-y-4">
                <h2 className="text-xl font-medium tracking-tight text-[#1A1A1A]">Admin Access</h2>
                {error && <div className="text-red-500 text-sm">{error}</div>}
                <input
                    className="w-full border-b border-gray-300 bg-transparent py-2 px-1 focus:outline-none focus:border-[#C27A59] transition-colors"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    className="w-full border-b border-gray-300 bg-transparent py-2 px-1 focus:outline-none focus:border-[#C27A59] transition-colors"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full bg-[#1A1A1A] text-[#F7F6F3] py-3 text-sm font-medium hover:bg-[#C27A59] transition-colors disabled:opacity-50`}
                >
                    {loading ? 'Logging in...' : 'Enter'}
                </button>
            </form>
        </div>
    );
};

export default AdminLogin;
