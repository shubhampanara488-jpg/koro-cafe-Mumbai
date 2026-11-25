import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { BLOG_CATEGORIES } from '../data/defaultCafeData';
import { BlogCategory, type BlogPost, type PageRoute } from '../types/cafe';

interface BlogPageProps {
  posts: BlogPost[];
  cafeName: string;
  activeSlug: string | null;
  onSelectPost: (slug: string | null) => void;
  onNavigate: (route: PageRoute) => void;
}

type BlogFilter = 'All' | BlogCategory;

export function BlogPage({
  posts,
  cafeName,
  activeSlug,
  onSelectPost,
  onNavigate,
}: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activePost = useMemo(
    () => (activeSlug ? posts.find((p) => p.slug === activeSlug) || null : null),
    [posts, activeSlug],
  );

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) return false;
      if (query) {
        const hay = `${post.title} ${post.excerpt} ${post.category} ${post.author}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, searchQuery]);

  // Article Reader View
  if (activePost) {
    return (
      <article className="pb-20">
        <div className="py-10 sm:py-14 px-5 sm:px-8 border-b border-[#3B241B]/10">
          <div className="max-w-3xl mx-auto space-y-6">
            <button
              type="button"
              onClick={() => onSelectPost(null)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5344] hover:text-[#3B241B] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Journal Stories</span>
            </button>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A6B4F]">
                <span className="font-semibold text-[#3B241B]">{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activePost.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.readTime}</span>
              </div>

              <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-semibold text-[#3B241B] leading-[1.12]">
                {activePost.title}
              </h1>

              <p className="text-sm text-[#6B5344]">By {activePost.author}</p>
            </div>
          </div>
        </div>

        <div className="py-10 sm:py-14 px-5 sm:px-8">
          <div className="max-w-3xl mx-auto space-y-10">
            {activePost.coverImageUrl && (
              <div className="aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-[#EDE4D7]">
                <SafeImage
                  src={activePost.coverImageUrl}
                  alt={activePost.coverAlt}
                  loading="eager"
                  fallbackTitle={activePost.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-6 text-base sm:text-[17px] text-[#3B241B]/90 leading-[1.75] max-w-[68ch]">
              {activePost.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-8 border-t border-[#3B241B]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <p className="font-serif text-xl font-semibold text-[#3B241B]">
                  Visit {cafeName} in Mumbai
                </p>
                <p className="text-sm text-[#5C4436]">
                  Taste our single-estate brews and fresh kitchen plates in person.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#3B241B] bg-[#FFFFFF] border border-[#3B241B]/15 rounded-lg hover:bg-[#EDE4D7]/60 transition-colors whitespace-nowrap"
                >
                  Explore Menu
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/reservations')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#F5EFE6] bg-[#3B241B] rounded-lg hover:bg-[#4F3226] transition-colors whitespace-nowrap"
                >
                  Book a Table
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Show lead story separately only on unfiltered initial view so no story is ever repeated
  const showLeadSplit =
    selectedCategory === 'All' && !searchQuery.trim() && filteredPosts.length > 1;
  const leadPost = showLeadSplit ? filteredPosts[0] : null;
  const gridPosts = showLeadSplit ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="pb-20">
      {/* Header & Controls */}
      <section className="py-12 sm:py-16 px-5 sm:px-8 border-b border-[#3B241B]/10">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6B4F]">
              Café Journal
            </p>
            <h1 className="font-serif text-[clamp(2.25rem,4vw,3.25rem)] font-semibold text-[#3B241B]">
              Notes on Coffee, Food &amp; Mumbai
            </h1>
            <p className="text-sm sm:text-base text-[#5C4436] leading-relaxed">
              Stories from our roastery counter, kitchen prep table, and everyday café culture.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Blog categories">
              {(['All', ...BLOG_CATEGORIES] as BlogFilter[]).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#3B241B] text-[#F5EFE6] border-[#3B241B]'
                        : 'bg-[#FFFFFF] text-[#5C4436] border-[#3B241B]/12 hover:border-[#3B241B]/30 hover:text-[#3B241B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#8A6B4F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories..."
                aria-label="Search blog posts"
                className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#FFFFFF] border border-[#3B241B]/15 text-sm text-[#3B241B] placeholder:text-[#8A6B4F]/75 focus:border-[#8A6B4F] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A6B4F] hover:text-[#3B241B] p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stories */}
      <section className="py-12 sm:py-16 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          {filteredPosts.length === 0 ? (
            <div className="bg-[#FFFFFF] rounded-2xl p-10 text-center border border-[#3B241B]/10 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#3B241B]">
                No stories match your search
              </h2>
              <p className="text-sm text-[#5C4436]">
                Try resetting the category filter or searching a different keyword.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="inline-flex items-center px-4 py-2 text-xs font-semibold text-[#F5EFE6] bg-[#3B241B] rounded-lg hover:bg-[#4F3226]"
              >
                Show All Stories
              </button>
            </div>
          ) : (
            <>
              {leadPost && (
                <article className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#3B241B]/10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#EDE4D7]">
                    <SafeImage
                      src={leadPost.coverImageUrl}
                      alt={leadPost.coverAlt}
                      loading="eager"
                      fallbackTitle={leadPost.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A6B4F]">
                        <span className="font-semibold text-[#3B241B]">{leadPost.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{leadPost.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{leadPost.readTime}</span>
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B241B] leading-snug">
                        {leadPost.title}
                      </h2>
                      <p className="text-sm sm:text-base text-[#5C4436] leading-relaxed">
                        {leadPost.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-[#3B241B]/8">
                      <span className="text-xs text-[#6B5344]">{leadPost.author}</span>
                      <button
                        type="button"
                        onClick={() => onSelectPost(leadPost.slug)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#3B241B] hover:text-[#8A6B4F] transition-colors whitespace-nowrap"
                      >
                        <span>Read Story</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {gridPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {gridPosts.map((post) => (
                    <article
                      key={post.id}
                      className="group bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#3B241B]/10 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="aspect-[4/3] overflow-hidden bg-[#EDE4D7]">
                          <SafeImage
                            src={post.coverImageUrl}
                            alt={post.coverAlt}
                            fallbackTitle={post.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="p-6 space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A6B4F]">
                            <span className="font-semibold text-[#3B241B]">{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{post.publishedAt}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.readTime}</span>
                          </div>
                          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#3B241B] leading-snug">
                            {post.title}
                          </h2>
                          <p className="text-sm text-[#5C4436] leading-relaxed">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-6 pt-3 border-t border-[#3B241B]/8 flex items-center justify-between">
                        <span className="text-xs text-[#6B5344]">{post.author}</span>
                        <button
                          type="button"
                          onClick={() => onSelectPost(post.slug)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B241B] hover:text-[#8A6B4F] transition-colors whitespace-nowrap"
                        >
                          <span>Read Story</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
