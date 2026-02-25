import { useEffect, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const sections = [
  { id: "hero", label: "Home" },
  { id: "business", label: "Business" },
  { id: "creative", label: "Creative" },
  { id: "athletic", label: "Athletic" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

const VerticalNav = () => {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight / 3;
      for (const section of [...sections].reverse()) {
        const el = document.getElementById(section.id);
        if (el && el.offsetTop <= scrollPos) {
          setActive(section.id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="fixed left-0 top-0 z-50 hidden h-screen w-16 flex-col items-center justify-center gap-6 md:flex">
      {sections.map((s) => (
        <Tooltip key={s.id} delayDuration={0}>
          <TooltipTrigger asChild>
            <button
              onClick={() => scrollTo(s.id)}
              className={`h-3 w-3 rounded-full border-2 transition-all duration-300 ${
                active === s.id
                  ? "scale-125 border-primary bg-primary"
                  : "border-muted-foreground bg-transparent hover:border-primary"
              }`}
              aria-label={s.label}
            />
          </TooltipTrigger>
          <TooltipContent side="right" className="rounded-full">
            <p>{s.label}</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </nav>
  );
};

export default VerticalNav;
