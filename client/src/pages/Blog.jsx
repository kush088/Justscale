import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PostGrid } from '../components/Cards.jsx';
import { PageHero } from '../components/ui.jsx';

export function blog({ data }) {
  const { page, posts, categories, filters, current, pages } = data;
  const [q, setQ] = useState(filters.q);
  const navigate = useNavigate();
  const url = (p) => { const s = new URLSearchParams(Object.entries({ ...filters, page: p > 1 ? p : '' }).filter(([, v]) => v)); return `/blog${s.toString() ? `?${s}` : ''}`; };
  return (
    <>
      <PageHero title={page.heading} intro={page.description} crumbs={[['Blog']]}>
        <form role="search" className="mt-8 flex max-w-md gap-2" action="/blog" onSubmit={(e) => { e.preventDefault(); navigate(q ? `/blog?q=${encodeURIComponent(q)}` : '/blog'); }}>
          <input name="q" value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search articles" aria-label="Search articles" />
          <button className="btn-dark">Search</button>
        </form>
      </PageHero>
      <div className="wrap py-14">
        <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
          {[{ slug: '', name: 'All' }, ...categories].map((c) => <Link key={c.slug} to={c.slug ? `/blog?category=${c.slug}` : '/blog'} className={filters.category === c.slug ? 'btn-dark !py-2' : 'btn-light !py-2'}>{c.name}</Link>)}
        </nav>
        <h2 className="sr-only">Articles</h2>
        {posts.length ? <PostGrid items={posts} /> : <p className="card text-center text-ink/70">No articles found yet.</p>}
        {pages > 1 && <nav aria-label="Pagination" className="mt-10 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => <Link key={i} to={url(i + 1)} aria-current={current === i + 1 ? 'page' : undefined} className={current === i + 1 ? 'btn-dark !px-4 !py-2' : 'btn-light !px-4 !py-2'}>{i + 1}</Link>)}</nav>}
      </div>
    </>
  );
}
