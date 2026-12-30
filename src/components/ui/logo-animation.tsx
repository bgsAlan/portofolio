"use client";

import Image from "next/image";
import { motion } from "motion/react";

export const AnimatedLogo = ({
  className,
  onClick,
}: {
  theme?: "dark" | "light";
  className?: string;
  onClick?: () => void;
}) => (
  <motion.button
    type="button"
    onClick={onClick}
    aria-label="Back to home"
    whileTap={{ scale: 0.92 }}
    className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
  >
    <Image
      src="/logo.png"
      alt=""
      width={32}
      height={32}
      priority
      className={className}
      style={{ imageRendering: "pixelated" }}
    />
  </motion.button>
);