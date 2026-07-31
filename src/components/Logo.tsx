type LogoProps = {
  className?: string;
};

/**
 * Logo mark — a quill descending into a circle.
 *
 * Rendered as an <img> pointing at /logo.svg so the asset can be swapped
 * out by replacing public/logo.svg, with no code change needed. The
 * placeholder file is an approximation; drop the real logo over it to
 * use the exact mark.
 */
const Logo = ({ className }: LogoProps) => (
  <img
    src="/logo.svg"
    alt="Pranav Krishnan"
    className={className}
    draggable={false}
  />
);

export default Logo;
