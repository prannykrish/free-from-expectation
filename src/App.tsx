import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Journal from "./pages/Journal";
import Create from "./pages/Create";
import Explore from "./pages/Explore";
import Athletic from "./pages/Athletic";
import ComingSoon from "./pages/ComingSoon";
import AccountBubble from "./components/AccountBubble";
import Index from "./pages/Index";
import ProjectDetail from "./pages/ProjectDetail";
import BlogPost from "./pages/BlogPost";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProjectEditor from "./pages/ProjectEditor";
import BlogEditor from "./pages/BlogEditor";
import ProjectRead from "./pages/ProjectRead";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/legacy" element={<Index />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/create" element={<Create />} />
          <Route path="/explore" element={<Explore />} />
          <Route
            path="/business"
            element={
              <ComingSoon
                eyebrow="Business"
                title="What I'm building."
                note="Ventures and ideas. This one's still being set up — coming soon."
              />
            }
          />
          <Route path="/athletic" element={<Athletic />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/project/:id/read" element={<ProjectRead />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/project/:id/edit" element={<ProjectEditor />} />
          <Route path="/admin/blog/:id/edit" element={<BlogEditor />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <AccountBubble />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
