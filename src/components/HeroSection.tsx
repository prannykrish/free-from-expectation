import { motion } from "framer-motion";

const HeroSection = () => {
  return (
    <section
      id="hero"
      className="flex min-h-screen items-center justify-center px-4"
    >
      <div className="text-center">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="font-serif text-6xl font-bold tracking-tight text-primary md:text-8xl"
        >
          Pranav Krishnan
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground md:text-xl"
        >
          I like creating things. Check out some of the things I've done below.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-16"
        >
          <button
            onClick={() => document.getElementById("business")?.scrollIntoView({ behavior: "smooth" })}
            className="text-muted-foreground transition-colors hover:text-primary"
            aria-label="Scroll down"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
