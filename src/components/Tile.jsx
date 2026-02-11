import { motion } from 'framer-motion';

const Tile = ({ className, children, onClick, delay = 0, isUnique = false, ...props }) => {
    const aspectClass = className?.includes('aspect-') ? '' : 'aspect-square';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: window.innerWidth > 768 ? 1.02 : 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            className={`relative ${aspectClass} overflow-hidden bg-gray-200 cursor-pointer group rounded-xl ${className} z-0`}
            onClick={onClick}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default Tile;
