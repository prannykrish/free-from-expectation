import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import AdminProjects from "@/components/admin/AdminProjects";
import AdminBlog from "@/components/admin/AdminBlog";
import AdminTravel from "@/components/admin/AdminTravel";

type TabId = "film" | "music" | "writing" | "journal" | "travel";

const TABS: { id: TabId; label: string }[] = [
  { id: "film", label: "Film" },
  { id: "music", label: "Music" },
  { id: "writing", label: "Writing" },
  { id: "journal", label: "Journal" },
  { id: "travel", label: "Travel" },
];

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [active, setActive] = useState<TabId>("film");
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/admin/login");
        return;
      }
      const { data } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });
      if (!data) {
        navigate("/admin/login");
        return;
      }
      setIsAdmin(true);
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-serif text-sm italic text-muted-foreground">
          Opening the archive…
        </p>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen px-6 md:px-20">
      {/* Top bar */}
      <div className="flex items-center justify-between pt-10 md:pt-14">
        <Link to="/" className="admin-button">
          ← View site
        </Link>
        <button onClick={handleLogout} className="admin-button">
          Sign out
        </button>
      </div>

      <div className="mx-auto max-w-5xl py-20 md:py-28">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-20 md:mb-28"
        >
          <p className="mb-5 text-[0.68rem] uppercase tracking-[0.35em] text-primary/80">
            — The archive
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-tight text-foreground md:text-6xl">
            What's kept, and what's coming.
          </h1>
        </motion.div>

        {/* Custom typographic tab strip */}
        <div className="mb-16 border-b border-border/60 md:mb-20">
          <div className="flex flex-wrap gap-x-10 gap-y-3 md:gap-x-14">
            {TABS.map((t) => {
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={`relative pb-5 text-[0.7rem] font-light uppercase tracking-[0.3em] transition-colors duration-500 ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground/60 hover:text-muted-foreground"
                  }`}
                >
                  {t.label}
                  {isActive && (
                    <motion.span
                      layoutId="admin-tab-underline"
                      className="absolute inset-x-0 -bottom-px h-px bg-primary"
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel */}
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {active === "journal" ? (
            <AdminBlog />
          ) : active === "travel" ? (
            <AdminTravel />
          ) : (
            <AdminProjects category={active} />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
