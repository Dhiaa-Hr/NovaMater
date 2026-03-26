"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function FloatingPaths({ position }: { position: number }) {
    // Harmonized colors: purple, teal, and soft pink that match the site's color scheme
    const colorPalette = [
        [139, 92, 246],   // Purple (violet-500)
        [45, 212, 191],   // Teal (teal-400) 
        [168, 85, 247],   // Purple (purple-500)
        [94, 234, 212],   // Teal (teal-300)
        [192, 132, 252],  // Light purple (purple-400)
        [20, 184, 166],   // Teal (teal-500)
    ];
    
    const paths = Array.from({ length: 36 }, (_, i) => {
        const colorIndex = i % colorPalette.length;
        const [r, g, b] = colorPalette[colorIndex];
        return {
            id: i,
            d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
                380 - i * 5 * position
            } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
                152 - i * 5 * position
            } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
                684 - i * 5 * position
            } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
            color: `rgba(${r},${g},${b},${0.15 + i * 0.02})`,
            width: 0.5 + i * 0.03,
        };
    });

    return (
        <div className="absolute inset-0 pointer-events-none">
            <svg
                className="w-full h-full"
                viewBox="0 0 696 316"
                fill="none"
            >
                <title>Background Paths</title>
                {paths.map((path) => (
                    <motion.path
                        key={path.id}
                        d={path.d}
                        stroke={path.color}
                        strokeWidth={path.width}
                        strokeOpacity={0.4 + path.id * 0.015}
                        initial={{ pathLength: 0.3, opacity: 0.6 }}
                        animate={{
                            pathLength: 1,
                            opacity: [0.3, 0.6, 0.3],
                            pathOffset: [0, 1, 0],
                        }}
                        transition={{
                            duration: 20 + Math.random() * 10,
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "linear",
                        }}
                    />
                ))}
            </svg>
        </div>
    );
}

export function BackgroundPaths({
    title,
    subtitle,
    ctaText,
    onCtaClick,
    children,
    backgroundOnly = false,
    variant = "light",
}: {
    title?: string;
    subtitle?: string;
    ctaText?: string;
    onCtaClick?: () => void;
    children?: React.ReactNode;
    backgroundOnly?: boolean;
    variant?: "light" | "dark-purple";
}) {
    const isDarkPurple = variant === "dark-purple";

    return (
        <div className={cn(
            "relative min-h-screen w-full flex items-center justify-center overflow-hidden transition-colors duration-500",
            isDarkPurple 
                ? "bg-gradient-to-br from-violet-950 via-purple-900 to-teal-950" 
                : "bg-gradient-to-br from-violet-50 via-white to-teal-50 dark:from-violet-950 dark:via-purple-950 dark:to-teal-950"
        )}>
            <div className="absolute inset-0 opacity-60">
                <FloatingPaths position={1} />
                <FloatingPaths position={-1} />
            </div>

            <div className="relative z-10 w-full h-full">
                {backgroundOnly ? (
                    children
                ) : (
                    <div className="container mx-auto px-4 md:px-6 text-center">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 2 }}
                            className="max-w-4xl mx-auto"
                        >
                            {title && (
                                <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold mb-4 tracking-tighter">
                                    {title.split(" ").map((word, wordIndex) => (
                                        <span
                                            key={wordIndex}
                                            className="inline-block mr-4 last:mr-0"
                                        >
                                            {word.split("").map((letter, letterIndex) => (
                                                <motion.span
                                                    key={`${wordIndex}-${letterIndex}`}
                                                    initial={{ y: 100, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    transition={{
                                                        delay:
                                                            wordIndex * 0.1 +
                                                            letterIndex * 0.03,
                                                        type: "spring",
                                                        stiffness: 150,
                                                        damping: 25,
                                                    }}
                                                    className={cn(
                                                        "inline-block text-transparent bg-clip-text bg-gradient-to-r",
                                                        isDarkPurple
                                                            ? "from-white to-purple-200"
                                                            : "from-neutral-900 to-neutral-700/80 dark:from-white dark:to-white/80"
                                                    )}
                                                >
                                                    {letter}
                                                </motion.span>
                                            ))}
                                        </span>
                                    ))}
                                </h1>
                            )}
                            
                            {subtitle && (
                                <p className={cn(
                                    "text-xl mb-8 max-w-2xl mx-auto",
                                    isDarkPurple ? "text-purple-100/70" : "text-neutral-600 dark:text-neutral-400"
                                )}>
                                    {subtitle}
                                </p>
                            )}

                            {ctaText && (
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={cn(
                                        "inline-block group relative p-px rounded-2xl backdrop-blur-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300",
                                        isDarkPurple
                                            ? "bg-gradient-to-b from-white/20 to-purple-500/20"
                                            : "bg-gradient-to-r from-primary to-secondary"
                                    )}
                                >
                                    <Button
                                        variant="ghost"
                                        onClick={onCtaClick}
                                        className={cn(
                                            "rounded-[1.15rem] px-8 py-6 text-lg font-semibold backdrop-blur-md transition-all duration-300 group-hover:-translate-y-0.5 border-0",
                                            isDarkPurple
                                                ? "bg-purple-900/40 hover:bg-purple-800/60 text-white hover:shadow-purple-500/20"
                                                : "bg-white hover:bg-white/95 text-primary font-bold hover:shadow-lg"
                                        )}
                                    >
                                        <span className="opacity-90 group-hover:opacity-100 transition-opacity">
                                            {ctaText}
                                        </span>
                                        <span
                                            className="ml-3 opacity-70 group-hover:opacity-100 group-hover:translate-x-1.5 
                                            transition-all duration-300"
                                        >
                                            →
                                        </span>
                                    </Button>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}
