import { AnimatePresence } from 'framer-motion';

const TileGrid = ({ children, className }) => {
    return (
        <div
            className={`grid grid-cols-2 md:grid-cols-3 gap-[12px] md:gap-[16px] w-full ${className}`}
        >
            <AnimatePresence mode="popLayout">
                {children}
            </AnimatePresence>
        </div>
    );
};

export default TileGrid;
