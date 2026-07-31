import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import VerticalNav from "@/components/VerticalNav";
import HeroSection from "@/components/HeroSection";
import SelectedWork from "@/components/SelectedWork";
import BlogSection from "@/components/BlogSection";
import ContactForm from "@/components/ContactForm";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [location.hash]);

  return (
    <>
      <VerticalNav />
      <main className="lg:pl-28">
        <HeroSection />
        <SelectedWork />
        <BlogSection />

        <section
          id="contact"
          className="px-6 py-32 md:px-20 md:py-40"
        >
          <div className="mx-auto max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl"
            >
              <p className="mb-6 text-[0.68rem] uppercase tracking-[0.35em] text-primary/80">
                — Contact
              </p>
              <h2 className="font-serif text-3xl font-medium leading-tight text-foreground md:text-5xl">
                Say something.
              </h2>
              <p className="mt-5 max-w-md font-serif text-base italic leading-relaxed text-muted-foreground md:text-lg">
                For collaborations, conversations, or anything worth the time.
              </p>

              <div className="mt-16 md:mt-20">
                <ContactForm />
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 px-6 py-10 text-xs uppercase tracking-[0.2em] text-muted-foreground md:px-20 lg:pl-36">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Pranav Krishnan</p>
          <p className="italic normal-case tracking-normal">
            Crafted with intention.
          </p>
        </div>
      </footer>
    </>
  );
};

export default Index;
