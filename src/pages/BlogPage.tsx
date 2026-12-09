import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug } from '../data/blog-posts';

export function BlogIndexPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    document.title = 'Diagnostic Health Guides & Blood Test Knowledge Center — Lablens';
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(BLOG_POSTS.map((p) => p.category));
    return ['All', ...Array.from(unique)];
  }, []);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.testQueryName.toLowerCase().includes(q) ||
        post.fastingRule.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Diagnostic Knowledge Center · {BLOG_POSTS.length} Clinical Test Guides
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Blood Test Preparation &amp; Interpretation Guides
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Evidence-based guides covering fasting rules, specimen tubes, turnaround times, and clinical context for routine and specialized pathology panels.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search blood test guides"
              placeholder="Search CBC, fasting, thyroid, dengue, vitamin..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono-tabular">
            Showing {filteredPosts.length} of {BLOG_POSTS.length} guides
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-teal-600 border-teal-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No matching guides found
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors"
          >
            Show All Guides
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.fastingRule}</span>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  <Link
                    to={`/blog/${post.slug}`}
                    className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {post.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-400"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Guide</span>
                </Link>
                <Link
                  to={`/?test=${encodeURIComponent(post.testQueryName)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  <span>Book Test</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const post = slug ? getBlogPostBySlug(slug) : undefined;

  useEffect(() => {
    if (post) {
      document.title = `${post.title} — Lablens Health Guides`;
    } else {
      document.title = 'Guide Not Found — Lablens';
    }
  }, [post]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Diagnostic guide not found
        </h1>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Health Guides
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Diagnostic Guides
        </Link>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
          <span className="font-semibold text-teal-700 dark:text-teal-400">{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {post.updatedAt}</span>
        </div>

        <h1
          className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight"
          style={{ textWrap: 'balance' }}
        >
          {post.title}
        </h1>

        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {post.summary}
        </p>

        {/* Unboxed Clinical Specimen Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Sample Type</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {post.sampleType}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Preparation / Fasting</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {post.fastingRule}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Report Turnaround</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {post.turnaround}
            </dd>
          </div>
        </dl>
      </div>

      {/* Article Body */}
      <div className="space-y-8 max-w-3xl">
        {post.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {section.heading}
            </h2>
            {section.body.map((para, idx) => (
              <p key={idx} className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {para}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* FAQs */}
        {post.faqs.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {post.faqs.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{faq.q}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Contextual Book Test CTA */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Ready to schedule this test?
          </p>
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Book {post.testQueryName} for Home Collection
          </p>
        </div>
        <Link
          to={`/?test=${encodeURIComponent(post.testQueryName)}`}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap shrink-0"
        >
          <span>Book Test Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
