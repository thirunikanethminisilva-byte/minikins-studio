import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Tile from './Tile';

const GalleryTile = ({ images, className }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (!images || images.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % images.length);
        }, 5000); // 5 second interval

        return () => clearInterval(interval);
    }, [images]);

    const handleClick = () => {
        if (!images || images.length <= 1) return;
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    return (
        <Tile
            onClick={handleClick}
            className={`col-span-2 md:col-span-3 aspect-[2/1] md:aspect-[3/1] cursor-pointer ${className}`}
        >
            <AnimatePresence mode="popLayout">
                <motion.img
                    key={currentIndex}
                    src={images[currentIndex]}
                    alt="Gallery Interaction"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} // Smooth, studio transition
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                />
            </AnimatePresence>
        </Tile>
    );
};

export default GalleryTile;
