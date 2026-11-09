import type { NewsStory } from "../../../../../services/news/types";
import { richTextExcerpt } from "../../../../../utils/rich-text";
import { NewsCard } from "./-components/NewsCard";
import newsStyles from "./styles.module.css";

type NewsListProps = {
  news: NewsStory[];
};

// CSS clamps the excerpt to seven lines; this cap only keeps the DOM payload
// bounded when the article is much longer than the visible excerpt.
const EXCERPT_MAX_LENGTH = 900;

export function NewsList({ news }: NewsListProps) {
  if (news.length === 0) {
    return <p>No hay novedades publicadas.</p>;
  }

  return (
    <ul className={newsStyles.newsList}>
      {news.map((item) => (
        <li key={item.id}>
          <NewsCard
            item={item}
            excerpt={richTextExcerpt(item.content, EXCERPT_MAX_LENGTH)}
          />
        </li>
      ))}
    </ul>
  );
}
