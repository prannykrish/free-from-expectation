import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminProjects from "@/components/admin/AdminProjects";
import AdminBlog from "@/components/admin/AdminBlog";

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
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
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="font-serif text-3xl font-bold text-primary">Admin Dashboard</h1>
          <Button variant="outline" className="rounded-xl" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>

        <Tabs defaultValue="business" className="w-full">
          <TabsList className="mb-6 rounded-xl bg-card">
            <TabsTrigger value="business" className="rounded-lg">Business</TabsTrigger>
            <TabsTrigger value="creative" className="rounded-lg">Creative</TabsTrigger>
            <TabsTrigger value="athletic" className="rounded-lg">Athletic</TabsTrigger>
            <TabsTrigger value="blog" className="rounded-lg">Blog</TabsTrigger>
          </TabsList>

          <TabsContent value="business">
            <AdminProjects category="business" />
          </TabsContent>
          <TabsContent value="creative">
            <AdminProjects category="creative" />
          </TabsContent>
          <TabsContent value="athletic">
            <AdminProjects category="athletic" />
          </TabsContent>
          <TabsContent value="blog">
            <AdminBlog />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
