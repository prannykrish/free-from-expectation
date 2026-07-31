import { Link, useLocation } from "react-router-dom";
import { User } from "lucide-react";
import { INK, PAPER, HAIR } from "./paper";

/**
 * A small, quiet account bubble pinned top-right on every public page. Tapping
 * it goes to /admin (which routes to sign-in if you're not already in). Hidden
 * on the admin routes themselves.
 */
const AccountBubble = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) return null;

  return (
    <Link
      to="/admin"
      aria-label="Account"
      className="fixed right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-opacity duration-300 hover:opacity-70"
      style={{
        top: "calc(env(safe-area-inset-top, 0px) + 0.75rem)",
        background: `${PAPER}d9`,
        borderColor: HAIR,
        color: INK,
      }}
    >
      <User className="h-4 w-4" strokeWidth={1.5} />
    </Link>
  );
};

export default AccountBubble;
