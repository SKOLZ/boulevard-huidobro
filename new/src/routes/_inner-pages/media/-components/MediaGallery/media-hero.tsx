import { type ReactNode, ViewTransition } from "react";

type MediaHeroProps = {
  id: string;
  children: ReactNode;
};

// Mount it on one side only: React pairs a deleted and an inserted boundary
// with the same name into one shared morph.
export function MediaHero({ id, children }: MediaHeroProps) {
  return (
    <ViewTransition name={`media-${id}`} default="none" share="media-hero">
      {children}
    </ViewTransition>
  );
}
