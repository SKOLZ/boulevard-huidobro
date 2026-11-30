import type { NewsSummary } from "../../../../../services/news/types";
import { NewsCard } from "./-components/NewsCard";
import newsStyles from "./styles.module.css";

type NewsListProps = {
  news: NewsSummary[];
};

export function NewsList({ news }: NewsListProps) {
  if (news.length === 0) {
    return <p>No hay novedades publicadas.</p>;
  }

  return (
    <ul className={newsStyles.newsList}>
      {news.map((item) => (
        <li key={item.id}>
          <NewsCard item={item} />
        </li>
      ))}
    </ul>
  );
}
