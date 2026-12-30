import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';

export const headingClass = 'font-bold text-gray-900 text-2xl sm:text-3xl lg:text-4xl leading-tight';

// Fades and slides its content in the first time it is scrolled to
export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function IconBadge({ icon: Icon, className = 'bg-[#efbf04] text-black' }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${className}`}>
      <Icon aria-hidden="true" className="w-6 h-6" />
    </span>
  );
}
