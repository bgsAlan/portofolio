"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useTransform,
  useScroll,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

export const TracingBeam = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const [svgHeight, setSvgHeight] = useState(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateHeight = () => {
      setSvgHeight(Math.max(0, el.offsetHeight - 42));
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    window.addEventListener("resize", updateHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  const y1 = useSpring(
    useTransform(scrollYProgress, [0, 0.85], [0, svgHeight]),
    {
      stiffness: 500,
      damping: 90,
    },
  );
  const y2 = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, Math.max(0, svgHeight - 160)]),
    {
      stiffness: 500,
      damping: 90,
    },
  );

  return (
    <motion.div
      ref={ref}
      className={cn("relative mx-auto h-full w-full", className)}
    >
      <div className="pointer-events-none absolute top-4 -left-11 md:-left-12 lg:-left-16">
        <div className="ml-[30px] sm:ml-[31px] flex h-2.5 w-2.5 sm:h-2 sm:w-2 items-center justify-center rounded-full border border-primary/60 bg-background">
          <div className="h-1 w-1 rounded-full bg-primary" />
        </div>
        {svgHeight > 0 && (
          <svg
            viewBox={`0 0 20 ${svgHeight}`}
            width="20"
            height={svgHeight}
            className="ml-4 block"
            aria-hidden="true"
          >
            <path
              d={`M 19 0 V ${svgHeight * 0.82} l -18 24 V ${svgHeight}`}
              fill="none"
              stroke="#3b82f6"
              strokeOpacity="0.2"
            />
            <motion.path
              d={`M 19 0 V ${svgHeight * 0.82} l -18 24 V ${svgHeight}`}
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="1.5"
              className="motion-reduce:hidden"
            />
            <defs>
              <motion.linearGradient
                id="gradient"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1={y1}
                y2={y2}
              >
                <stop stopColor="#60a5fa" stopOpacity="0" />
                <stop stopColor="#60a5fa" />
                <stop offset="0.35" stopColor="#3b82f6" />
                <stop offset="1" stopColor="#1d4ed8" stopOpacity="0" />
              </motion.linearGradient>
            </defs>
          </svg>
        )}
      </div>
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
};
