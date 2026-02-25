import VerticalNav from "@/components/VerticalNav";
import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import BlogSection from "@/components/BlogSection";
import ContactSection from "@/components/ContactSection";

const Index = () => {
  return (
    <>
      <VerticalNav />
      <main>
        <HeroSection />
        <ProjectsSection
          id="business"
          title="Business"
          subtitle="Entrepreneurial ventures and the stories behind them."
          category="business"
        />
        <ProjectsSection
          id="creative"
          title="Creative"
          subtitle="Film, music, literature, and everything in between."
          category="creative"
        />
        <ProjectsSection
          id="athletic"
          title="Athletic"
          subtitle="Pushing limits, on and off the field."
          category="athletic"
        />
        <BlogSection />
        <ContactSection />
      </main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground md:pl-16">
        <p>© {new Date().getFullYear()} Pranav Krishnan. All rights reserved.</p>
      </footer>
    </>
  );
};

export default Index;
