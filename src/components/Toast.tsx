import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../lib/store';

export function Toast() {
  const { toast } = useStore();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: 'spring', damping: 24, stiffness: 320 }}
          style={{
            position: 'fixed',
            bottom: 'calc(var(--tabbar) + var(--safe-b) + 22px)',
            left: '50%',
            x: '-50%',
            zIndex: 120,
            padding: '12px 20px',
            borderRadius: 999,
            background: 'linear-gradient(135deg,#f8e7b0,#d8b05c 45%,#a9803a)',
            color: '#241a05',
            fontSize: 12.5,
            fontWeight: 800,
            letterSpacing: '0.01em',
            boxShadow: '0 16px 40px -12px rgba(216,176,92,.75)',
            whiteSpace: 'nowrap',
            maxWidth: '88vw',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
