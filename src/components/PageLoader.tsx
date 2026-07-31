import { motion } from "framer-motion";
import { PAPER, INK } from "./paper";

/**
 * Page-wide loading state — paper canvas, a single quietly breathing hairline.
 * No logo, no spinner: it should feel like the page is simply arriving.
 */
const PageLoader = () => (
  <div
    className="relative z-10 flex min-h-screen items-center justify-center"
    style={{ background: PAPER }}
  >
    <motion.span
      className="block h-px w-10"
      style={{ background: INK }}
      animate={{ opacity: [0.15, 0.5, 0.15], scaleX: [0.8, 1, 0.8] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
    />
  </div>
);

export default PageLoader;
