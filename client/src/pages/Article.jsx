import ArticleView from '../components/ArticleView.jsx';
import { PostGrid } from '../components/Cards.jsx';
import { Cta } from '../components/ui.jsx';

export default function Article({ data }) {
  return (
    <>
      <ArticleView item={data.item} />
      {data.related.length > 0 && <section className="wrap py-10"><h2 className="mb-6 text-2xl font-bold">Related articles</h2><PostGrid items={data.related} /></section>}
      <Cta data={data.cta} />
    </>
  );
}
