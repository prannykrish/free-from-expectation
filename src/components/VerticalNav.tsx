import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";

type Section = { id: string; label: string };

const SECTIONS: Section[] = [
  { id: "film", label: "Film" },
  { id: "music", label: "Music" },
  { id: "writing", label: "Writing" },
  { id: "journal", label: "Journal" },
  { id: "contact", label: "Contact" },
];

const TRACKED_IDS = SECTIONS.map((s) => s.id);

const VerticalNav = () => {
  const [active, setActive] = useState<string>("hero");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight / 3;
      for (let i = TRACKED_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(TRACKED_IDS[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActive(TRACKED_IDS[i]);
          return;
        }
      }
      setActive("hero");
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    // Outer wrapper handles vertical centering so the inner motion
    // element can own its own transform without fighting translate-y.
    <div
      className="fixed left-6 top-1/2 z-50 hidden -translate-y-1/2 lg:block"
      aria-label="Primary navigation"
    >
      <motion.nav
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Primary"
      >
        <div className="flex flex-col items-center gap-4 rounded-full border border-border/20 bg-background/70 px-1.5 py-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md">
          {/* Logo — scrolls to hero */}
          <button
            onClick={() => scrollTo("hero")}
            className="group flex h-9 w-9 items-center justify-center transition-transform duration-500 hover:scale-[1.04]"
            aria-label="Top of page"
          >
            <Logo className="h-8 w-8 text-foreground transition-opacity duration-500 group-hover:opacity-80" />
          </button>

          {/* Divider */}
          <span className="block h-px w-5 bg-border/50" />

          {/* Nav items — Contact lives in the same list as everything else */}
          <ul className="flex flex-col items-center">
            {SECTIONS.map((s) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <button
                    onClick={() => scrollTo(s.id)}
                    className={`relative block px-2 py-2 text-[0.64rem] font-light uppercase tracking-[0.2em] transition-colors duration-500 ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground/70 hover:text-foreground"
                    }`}
                  >
                    {s.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-2 -bottom-px h-px bg-primary/70"
                        transition={{
                          duration: 0.55,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.nav>
    </div>
  );
};

export default VerticalNav;
