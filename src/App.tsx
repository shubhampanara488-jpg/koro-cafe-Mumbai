import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { DEFAULT_SITE_DATA } from './data/defaultCafeData';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { ManagePage } from './pages/ManagePage';
import { MenuPage } from './pages/MenuPage';
import { ReservationsPage } from './pages/ReservationsPage';
import type { PageRoute, SiteData } from './types/cafe';

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/about',
  '/menu',
  '/gallery',
  '/blog',
  '/reservations',
  '/contact',
  '/manage',
];

function parseLocation(pathname: string): { route: PageRoute; blogSlug: string | null } {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/blog/')) {
    const slug = normalized.slice('/blog/'.length).trim();
    return { route: '/blog', blogSlug: slug || null };
  }
  const route = VALID_ROUTES.includes(normalized as PageRoute)
    ? (normalized as PageRoute)
    : '/';
  return { route, blogSlug: null };
}

export default function App() {
  const initial = parseLocation(window.location.pathname);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initial.route);
  const [blogSlug, setBlogSlug] = useState<string | null>(initial.blogSlug);
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);

  useEffect(() => {
    fetch('/api/site')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload && payload.config && Array.isArray(payload.menu)) {
          setSiteData({
            ...DEFAULT_SITE_DATA,
            ...payload,
            blogPosts:
              Array.isArray(payload.blogPosts) && payload.blogPosts.length > 0
                ? payload.blogPosts
                : DEFAULT_SITE_DATA.blogPosts,
          });
        }
      })
      .catch(() => {
        // Keep seeded default data if backend is offline during static preview
      });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation(window.location.pathname);
      setCurrentRoute(parsed.route);
      setBlogSlug(parsed.blogSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update per-page SEO title & meta description
  useEffect(() => {
    const name = siteData.config.name;
    const activePost =
      currentRoute === '/blog' && blogSlug
        ? siteData.blogPosts.find((p) => p.slug === blogSlug)
        : null;

    const seoMap: Record<PageRoute, { title: string; desc: string }> = {
      '/': {
        title: `${name} — Modern Aesthetic Café in Mumbai`,
        desc: `${siteData.config.tagline} Discover ${name} in ${siteData.config.neighborhood} for specialty coffee, fresh food, and budget-friendly prices.`,
      },
      '/about': {
        title: `About Us — ${name} Mumbai`,
        desc: `Read the story, vision, and coffee philosophy behind ${name}, a welcoming neighbourhood café in Mumbai.`,
      },
      '/menu': {
        title: `Digital Menu (INR) — ${name} Mumbai`,
        desc: `Browse hot coffee, cold brew, chai, breakfast plates, sandwiches, pastas, and desserts at ${name}.`,
      },
      '/gallery': {
        title: `Gallery — ${name} Mumbai`,
        desc: `Explore interior spaces, seating nooks, specialty coffee, and fresh food at ${name}.`,
      },
      '/blog': activePost
        ? {
            title: `${activePost.title} — ${name} Journal`,
            desc: activePost.excerpt,
          }
        : {
            title: `Journal & Blog — ${name} Mumbai`,
            desc: `Stories on Indian single-estate coffee, sourdough baking, and café culture in Mumbai from ${name}.`,
          },
      '/reservations': {
        title: `Book a Table — ${name} Mumbai`,
        desc: `Submit a table reservation enquiry for ${name} in Mumbai.`,
      },
      '/contact': {
        title: `Contact & Directions — ${name} Mumbai`,
        desc: `Find ${name}'s address, opening hours, WhatsApp contact, and Google Maps directions in Mumbai.`,
      },
      '/manage': {
        title: `Café Setup & Enquiries — ${name}`,
        desc: `Manage café branding, Mumbai location, menu items, blog stories, and reservation enquiries.`,
      },
    };

    const meta = seoMap[currentRoute];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.desc);
    }
  }, [currentRoute, blogSlug, siteData.config, siteData.blogPosts]);

  const navigate = (route: PageRoute) => {
    if (route !== currentRoute || blogSlug !== null) {
      window.history.pushState({}, '', route);
      setCurrentRoute(route);
      setBlogSlug(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectBlogPost = (slug: string | null) => {
    const targetPath = slug ? `/blog/${slug}` : '/blog';
    window.history.pushState({}, '', targetPath);
    setCurrentRoute('/blog');
    setBlogSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE6] text-[#3B241B]">
      <Navbar
        cafeName={siteData.config.name}
        currentRoute={currentRoute}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {currentRoute === '/' && <HomePage data={siteData} onNavigate={navigate} />}
        {currentRoute === '/about' && (
          <AboutPage config={siteData.config} onNavigate={navigate} />
        )}
        {currentRoute === '/menu' && (
          <MenuPage
            menu={siteData.menu}
            cafeName={siteData.config.name}
            onNavigate={navigate}
          />
        )}
        {currentRoute === '/gallery' && (
          <GalleryPage gallery={siteData.gallery} cafeName={siteData.config.name} />
        )}
        {currentRoute === '/blog' && (
          <BlogPage
            posts={siteData.blogPosts}
            cafeName={siteData.config.name}
            activeSlug={blogSlug}
            onSelectPost={selectBlogPost}
            onNavigate={navigate}
          />
        )}
        {currentRoute === '/reservations' && (
          <ReservationsPage config={siteData.config} />
        )}
        {currentRoute === '/contact' && <ContactPage config={siteData.config} />}
        {currentRoute === '/manage' && (
          <ManagePage data={siteData} onSiteUpdated={setSiteData} />
        )}
      </main>

      <Footer config={siteData.config} onNavigate={navigate} />
      <Analytics />
    </div>
  );
}
