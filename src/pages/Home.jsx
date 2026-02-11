import { useState, useMemo, useEffect } from 'react'
import Tile from '../components/Tile'
import TileGrid from '../components/TileGrid'
import ProductDetail from '../components/ProductDetail'
import GalleryTile from '../components/GalleryTile'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, RefreshCcw } from 'lucide-react'
import { fetchProducts, fetchCategories, fetchGalleries } from '../services/supabaseService'
import { getCachedData, setCachedData } from '../utils/dataCache'

const LoadingGrid = ({ count = 4, itemClass = "aspect-square" }) => (
    <TileGrid className="mt-4 md:mt-4">
        {Array.from({ length: count }).map((_, i) => (
            <div key={i} className={`bg-gray-100 rounded-xl ${itemClass}`} />
        ))}
    </TileGrid>
);

function Home() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeCategorySlug, setActiveCategorySlug] = useState("all");
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Data State
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [galleries, setGalleries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const loadData = async (forceInit = false) => {
        const cached = getCachedData();
        if (cached && !forceInit) {
            setProducts(cached.products);
            setCategories(cached.categories);
            setGalleries(cached.galleries);
            setLoading(false);
            return;
        }

        try {
            setError(false);
            setLoading(true);
            const [p, c, g] = await Promise.all([
                fetchProducts(false),
                fetchCategories(),
                fetchGalleries(false)
            ]);

            const data = { products: p || [], categories: c || [], galleries: g || [] };
            setProducts(data.products);
            setCategories(data.categories);
            setGalleries(data.galleries);
            setCachedData(data);
        } catch (err) {
            console.error("Error loading data:", err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const activeCategoryLabel = useMemo(() => {
        if (activeCategorySlug === 'all') return 'Browse all';
        return categories.find(c => c.slug === activeCategorySlug)?.name || 'Browse all';
    }, [activeCategorySlug, categories]);

    const filteredProducts = useMemo(() => {
        let displayed = products;
        if (activeCategorySlug !== "all") {
            displayed = displayed.filter(p => p.category?.slug === activeCategorySlug);
        }
        return displayed;
    }, [activeCategorySlug, products]);

    const topGalleries = useMemo(() => {
        return galleries.filter(g => (g.insert_after_index === undefined || g.insert_after_index < 0));
    }, [galleries]);

    const inlineGalleries = useMemo(() => {
        return galleries.filter(g => g.insert_after_index >= 0);
    }, [galleries]);

    const handleCategoryClick = (slug) => {
        setActiveCategorySlug(slug);
        setIsMenuOpen(false);
    };

    if (selectedProduct) {
        return <ProductDetail product={selectedProduct} onBack={() => setSelectedProduct(null)} />;
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F6F3] p-6 text-center space-y-4">
                <p className="text-[#1A1A1A] text-sm font-medium tracking-tight">Unable to load right now.</p>
                <button
                    onClick={() => loadData(true)}
                    className="flex items-center gap-2 text-[#C27A59] text-xs uppercase tracking-widest font-bold hover:opacity-70 transition-opacity"
                >
                    <RefreshCcw size={14} /> Retry
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen font-sans bg-[#F7F6F3]">
            <div className="bg-[#F7F6F3] relative z-20">
                <header className="px-4 md:px-6 pt-6 md:pt-8 flex justify-between items-center max-w-7xl mx-auto w-full">
                    <h1 className="text-xl md:text-2xl font-medium tracking-tight text-[#1A1A1A]">
                        MINIKIN. STUDIO
                    </h1>
                    {!loading && (
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="flex items-center gap-2 text-sm font-medium hover:text-[#C27A59] transition-colors group"
                        >
                            {activeCategoryLabel}
                            <ChevronDown
                                size={16}
                                className={`transition-transform duration-300 ${isMenuOpen ? "rotate-180" : ""}`}
                            />
                        </button>
                    )}
                </header>

                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                            className="overflow-hidden border-b border-gray-200/50"
                        >
                            <div className="max-w-7xl mx-auto px-4 md:px-6 pb-8 pt-2">
                                <nav className="flex flex-col md:flex-row md:flex-wrap gap-4 md:gap-x-12">
                                    <button
                                        onClick={() => handleCategoryClick("all")}
                                        className={`text-left text-2xl md:text-3xl font-light tracking-tight transition-colors duration-200
                                            ${activeCategorySlug === "all" ? "text-[#C27A59]" : "text-[#1A1A1A] hover:text-[#C27A59]"}
                                        `}
                                    >
                                        All
                                    </button>
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => handleCategoryClick(cat.slug)}
                                            className={`text-left text-2xl md:text-3xl font-light tracking-tight transition-colors duration-200
                                                ${activeCategorySlug === cat.slug ? "text-[#C27A59]" : "text-[#1A1A1A] hover:text-[#C27A59]"}
                                            `}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <main className="px-4 md:px-6 pb-20 max-w-7xl mx-auto w-full pt-4 md:pt-4">
                {loading ? (
                    <div className="space-y-3 md:space-y-4">
                        <LoadingGrid
                            count={1}
                            itemClass="col-span-2 md:col-span-3 aspect-[2/1] md:aspect-[3/1]"
                        />
                        <LoadingGrid count={8} />
                    </div>
                ) : (
                    <>
                        {/* Unified Grid System */}
                        <section>
                            <TileGrid>
                                {/* 1. Top Galleries - Always at the start */}
                                {topGalleries.length > 0 && topGalleries.map((gallery) => (
                                    <GalleryTile
                                        key={gallery.id}
                                        className="bg-gray-200"
                                        images={gallery.image_urls}
                                    />
                                ))}

                                {/* 2. Products - Interleaved with Inline Galleries */}
                                {filteredProducts.map((item, index) => (
                                    <div key={item.id} className="contents">
                                        <Tile
                                            className="bg-gray-100 group"
                                            onClick={() => setSelectedProduct(item)}
                                            isUnique={item.is_unique && item.status === 'available'}
                                        >
                                            <div className="relative w-full h-full">
                                                <img
                                                    src={item.cover_image_url}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                                                    loading="lazy"
                                                />
                                                <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/40 to-transparent flex justify-between items-end">
                                                    <div>
                                                        <p className="text-white text-sm font-medium tracking-wide leading-tight">
                                                            {item.title}
                                                        </p>
                                                        <p className="text-white/60 text-[10px] uppercase tracking-wider mt-1">
                                                            {item.category?.name}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </Tile>

                                        {/* Inject Inline Gallery if position matches */}
                                        {/* Note: Interleaving mostly makes sense in 'All' view */}
                                        {activeCategorySlug === 'all' && inlineGalleries.filter(g => g.insert_after_index === index + 1).map(gallery => (
                                            <GalleryTile
                                                key={gallery.id}
                                                className="bg-gray-200"
                                                images={gallery.image_urls}
                                            />
                                        ))}
                                    </div>
                                ))}

                                {filteredProducts.length === 0 && (
                                    <div className="col-span-full py-20 text-center text-gray-400">
                                        No items found in this category.
                                    </div>
                                )}
                            </TileGrid>
                        </section>
                    </>
                )}
            </main>

            <footer className="text-center py-10 text-gray-400 text-[10px] tracking-widest uppercase border-t border-gray-100/50 mx-4 md:mx-6">
                © 2026 Minikin Studio
            </footer>
        </div>
    )
}

export default Home
