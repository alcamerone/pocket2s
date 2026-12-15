"use client";

import { MotionConfig } from "motion/react";

// reducedMotion="user" turns off motion.* transforms when the OS asks for reduced motion
const MotionProvider = ({ children }: { children: React.ReactNode }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);

export default MotionProvider;
