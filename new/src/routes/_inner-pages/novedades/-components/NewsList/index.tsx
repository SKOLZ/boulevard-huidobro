import type { NewsStory } from "../../../../../services/news/types";
import { richTextExcerpt } from "../../../../../utils/rich-text";
import newsStyles from "./styles.module.css";
import { NewsCard } from "../NewsCard";

type NewsListProps = {
  news: NewsStory[];
};

export function NewsList({ news }: NewsListProps) {
  if (news.length === 0) {
    return <p>No hay novedades publicadas.</p>;
  }

  return (
    <ul className={newsStyles.newsList}>
      {news.map((item) => (
        <li key={item.id}>
          <NewsCard item={item} excerpt={richTextExcerpt(item.content)} />
        </li>
      ))}
    </ul>
  );
}
