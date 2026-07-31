import { motion } from "framer-motion";

const HeroSection = () => {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center px-6 md:px-20"
    >
      <div className="max-w-4xl">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="mb-8 text-xs uppercase tracking-[0.3em] text-muted-foreground"
        >
          Film · Music · Writing
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-5xl font-medium leading-[1.05] tracking-tight text-foreground md:text-7xl lg:text-[7.5rem]"
        >
          Etterath Productions.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 max-w-xl font-serif text-xl italic leading-relaxed text-muted-foreground md:text-2xl"
        >
          I write, compose, and make films — in pursuit of mastery.
        </motion.p>
      </div>
    </section>
  );
};

export default HeroSection;
