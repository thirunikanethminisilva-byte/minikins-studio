import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { fetchProduct } from '../services/supabaseService';

const ProductDetail = ({ product: initialProduct, onBack }) => {
    const [product, setProduct] = useState(initialProduct);
    const [loading, setLoading] = useState(!initialProduct);
    const [error, setError] = useState(false);
    const [buttonState, setButtonState] = useState('DEFAULT'); // DEFAULT, LOADING

    const loadProduct = async () => {
        if (!initialProduct?.id) {
            setError(true);
            return;
        }
        try {
            setLoading(true);
            setError(false);
            const data = await fetchProduct(initialProduct.id);
            setProduct(data);
        } catch (err) {
            console.error(err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!initialProduct) {
            loadProduct();
        }
    }, [initialProduct]);

    const availability = product?.status || 'available';

    const handlePurchase = () => {
        if (availability !== 'available') return;
        setButtonState('LOADING');
        setTimeout(() => {
            alert("Redirecting to PayPal... (Simulation)");
            setButtonState('DEFAULT');
        }, 1500);
    };

    const getButtonConfig = () => {
        if (buttonState === 'LOADING') {
            return { text: "Opening PayPal...", disabled: true, classes: "bg-[#C27A59] opacity-80" };
        }
        switch (availability) {
            case 'available':
                return { text: "I want this!", disabled: false, classes: "bg-[#C27A59] text-[#F7F6F3]" };
            case 'cleared':
                return { text: "Stock cleared", disabled: true, classes: "bg-gray-200 text-gray-400" };
            case 'collected':
                return { text: "Collected", disabled: true, classes: "bg-gray-200 text-gray-400" };
            default:
                return { text: "Unavailable", disabled: true, classes: "bg-gray-200" };
        }
    };

    const btnConfig = getButtonConfig();

    const formattedPrice = product ? new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: product.currency || 'EUR',
    }).format((product.price_cents || 0) / 100) : '';

    if (error) {
        return (
            <div className="min-h-screen bg-[#F7F6F3] flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
                <p className="text-[#1A1A1A] text-sm font-medium">Unable to load right now.</p>
                <button onClick={loadProduct} className="flex items-center gap-2 text-[#C27A59] text-xs uppercase tracking-widest font-bold">
                    <RefreshCw size={14} /> Retry
                </button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen bg-[#F7F6F3] pb-24 md:pb-12 font-sans"
        >
            <nav className="px-4 py-6 md:px-6 md:py-8 max-w-7xl mx-auto w-full sticky top-0 bg-[#F7F6F3]/90 backdrop-blur-sm z-10 flex items-center">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-sm font-medium text-[#1A1A1A] hover:opacity-60 transition-opacity"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>
            </nav>

            <main className="max-w-3xl mx-auto px-4 md:px-6">
                <div className="space-y-4 mb-8">
                    {loading ? (
                        <div className="aspect-square w-full bg-gray-100 rounded-xl" />
                    ) : (
                        <div className="aspect-square w-full bg-gray-100 overflow-hidden rounded-xl">
                            <img
                                src={product.cover_image_url}
                                alt={product.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {!loading && product?.image_urls && product.image_urls.slice(1).map((url, idx) => (
                        <div key={idx} className="aspect-square w-full bg-gray-100 overflow-hidden hidden md:block rounded-xl">
                            <img
                                src={url}
                                alt={`${product.title} detail`}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    {loading ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="h-8 w-1/2 bg-gray-100 rounded-lg" />
                                <div className="h-8 w-24 bg-gray-100 rounded-lg" />
                            </div>
                            <div className="h-4 w-full bg-gray-100 rounded-lg" />
                            <div className="h-4 w-5/6 bg-gray-100 rounded-lg" />
                        </div>
                    ) : (
                        <>
                            <div className="flex justify-between items-start">
                                <h1 className="text-2xl md:text-3xl font-semibold text-[#1A1A1A] tracking-tight">{product.title}</h1>
                                <span className="text-xl font-medium text-[#1A1A1A]">{formattedPrice}</span>
                            </div>

                            <p className="text-[#1A1A1A]/80 leading-relaxed max-w-xl">
                                {product.description}
                            </p>

                            <div className="pt-4 text-sm text-gray-400">
                                Category: {product.category?.name}
                            </div>
                        </>
                    )}
                </div>
            </main>

            <div className="fixed bottom-0 left-0 w-full p-4 bg-[#F7F6F3] md:static md:bg-transparent md:p-0 md:mt-12 md:max-w-3xl md:mx-auto md:px-6 z-20">
                <button
                    onClick={handlePurchase}
                    disabled={btnConfig.disabled || loading}
                    className={`w-full h-[52px] rounded-xl font-medium text-lg transition-all active:scale-[0.98] flex items-center justify-center ${btnConfig.classes} ${loading ? 'opacity-50' : ''}`}
                >
                    {loading ? '..."' : btnConfig.text}
                </button>
                {!loading && availability === 'cleared' && (
                    <p className="text-center text-[10px] text-gray-400 mt-2">This item is currently unavailable.</p>
                )}
                {!loading && availability === 'collected' && (
                    <p className="text-center text-[10px] text-gray-400 mt-2">This piece has been collected.</p>
                )}
            </div>
        </motion.div>
    );
};

export default ProductDetail;
