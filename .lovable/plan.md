# Pranav Krishnan — Personal Portfolio

## Design & Theme

- **Color scheme**: Royal gold (#D4A843-ish) on deep red velvet (#4A0E0E-ish) — richer and more regal than the reference, not too maroon
- **Typography**: Elegant serif font (e.g., Playfair Display) for headings, clean sans-serif for body
- **Style**: All components fully rounded, no icons/particles/neon — simple, elegant, profound
- **Layout**: Full-width sections, generous spacing, minimal ornamentation

## Public Website

### Left Vertical Navigation

- Fixed vertical nav bar on the left side, centered vertically
- Small circular indicators or text labels for each section
- Tooltip on hover showing section name
- Click scrolls smoothly to the corresponding section

### Sections (single scrolling page)

1. **Hero** — Full-screen intro with "Pranav Krishnan" and tagline "I like creating things. Check out some of the things I've done below."
2. **Business** — Grid/cards for entrepreneurial projects. Each card shows an image/video, title, and brief description. A "Read More" button navigates to a dedicated detail page showing successes, failures, lessons, and stories (rich text content).
3. **Creative** — Same card format for film, music, and literature projects, each with its own detail page.
4. **Athletic** — Same card format for athletic achievements, each with its own detail page.
5. **Blog** — Perplexity-inspired blog listing: category filter chips at top, search bar, 3-column grid of blog post cards with images, titles, and dates. Clicking a post opens a full article page with author info, publish date, share links, and rich text body.
6. **Contact** — Clean form (name, email, message) that sends an email to [pkrishnan0704@gmail.com](mailto:pkrishnan0704@gmail.com) via a backend edge function.

## Admin Panel (separate route, password-protected)

- **Login**: Email/password authentication via Supabase Auth
- **Dashboard**: Manage all content sections
- **Content Editor**: Add/edit/delete items for Business, Creative, and Athletic sections — upload images/videos, write descriptions, and use a rich text editor for the detail page content (successes, failures, lessons, stories)
- **Blog Editor**: Write and publish blog posts with a rich text editor, set category tags, upload cover images
- **All changes reflect immediately** on the public site (content stored in Supabase database)

## Backend (Supabase)

- **Database tables**: projects (business/creative/athletic items), blog_posts, contact_messages
- **Storage**: Image and video uploads for project media and blog covers
- **Auth**: Admin user authentication
- **Edge Function**: Send contact form submissions as emails
- **RLS policies**: Public read access for content, admin-only write access