import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user");

      const { data: hasRole } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });

      if (!hasRole) {
        await supabase.auth.signOut();
        throw new Error("You don't have admin access.");
      }

      navigate("/admin");
    } catch (err) {
      toast({
        title: "Entry denied",
        description:
          err instanceof Error ? err.message : "Invalid credentials.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col px-6 md:px-20">
      {/* Top strip — back to site */}
      <div className="pt-10 md:pt-14">
        <Link to="/" className="admin-button">
          ← To the site
        </Link>
      </div>

      {/* Centered form */}
      <div className="flex flex-1 items-center justify-center py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <p className="mb-5 text-[0.68rem] uppercase tracking-[0.35em] text-primary/80">
            — Private
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-tight text-foreground md:text-5xl">
            The back room.
          </h1>
          <p className="mt-5 max-w-sm font-serif text-base italic leading-relaxed text-muted-foreground md:text-lg">
            Where the archive is kept, shaped, and sometimes pruned.
          </p>

          <form onSubmit={handleLogin} className="mt-16 space-y-10">
            <div>
              <label htmlFor="email" className="admin-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="admin-field mt-2 block w-full"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="password" className="admin-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-field mt-2 block w-full"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="admin-button-primary"
              >
                {loading ? "Opening…" : "Enter →"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
