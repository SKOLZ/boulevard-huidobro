import {
  type StoryblokReactRichTextComponentMap,
  type StoryblokReactRichTextProps,
  StoryblokRichText,
  type StoryblokRichTextDoc,
} from "@storyblok/react";
import { StoryblokImage } from "#/components/StoryblokImage";
import type { TextImage as TextImageBlock } from "#storyblok/components";
import styles from "./styles.module.css";

// 920px = the page container without its gutters.
const FULL_IMAGE = {
  widths: [640, 960, 1280, 1680],
  sizes: "(max-width: 1000px) calc(100vw - 80px), 920px",
};

const SIDE_IMAGE = {
  widths: [300, 600],
  sizes: "(max-width: 802px) calc(100vw - 80px), 300px",
};

// The library aligns text with inline styles, which the CSP blocks.
function withAlignment(
  className: string,
  textAlign: string | null | undefined,
) {
  return textAlign === "center" ? `${className} ${styles.centered}` : className;
}

function Paragraph({
  attrs,
  content,
  children,
}: StoryblokReactRichTextProps<"paragraph">) {
  if (!content?.length) return null;
  // Storyblok's editor wraps images in paragraphs when it saves.
  if (content.every((node) => node.type === "image")) return children;
  return (
    <p className={withAlignment(styles.paragraph, attrs?.textAlign)}>
      {children}
    </p>
  );
}

function Heading({ attrs, children }: StoryblokReactRichTextProps<"heading">) {
  const Tag = `h${attrs.level ?? 2}` as const;
  return (
    <Tag className={withAlignment(styles.heading, attrs.textAlign)}>
      {children}
    </Tag>
  );
}

function Image({ attrs }: StoryblokReactRichTextProps<"image">) {
  if (!attrs.src) return null;
  return (
    <StoryblokImage
      className={styles.image}
      src={attrs.src}
      alt={attrs.alt ?? ""}
      {...FULL_IMAGE}
    />
  );
}

type TextImageProps = Pick<TextImageBlock, "text" | "image"> &
  Pick<RichTextProps, "components">;

function TextImage({ text, image, components }: TextImageProps) {
  const content = <RichText document={text} components={components} />;
  if (!image?.filename) return content;

  return (
    <div className={styles.textImage}>
      <div className={styles.columns}>
        <div>{content}</div>
        <StoryblokImage
          className={styles.sideImage}
          src={image.filename}
          alt={image.alt ?? ""}
          loading="eager"
          {...SIDE_IMAGE}
        />
      </div>
    </div>
  );
}

// Every block that editors can insert in a rich text field.
type EmbeddedBlock = TextImageBlock;

function Blocks({ attrs, context }: StoryblokReactRichTextProps<"blok">) {
  const blocks = (attrs.body ?? []) as unknown as EmbeddedBlock[];

  return blocks.map((block) => {
    switch (block.component) {
      case "text_image":
        return (
          <TextImage
            key={block._uid}
            text={block.text}
            image={block.image}
            components={context.components}
          />
        );
      default:
        return null;
    }
  });
}

const DEFAULT_COMPONENTS: StoryblokReactRichTextComponentMap = {
  paragraph: Paragraph,
  heading: Heading,
  image: Image,
  blok: Blocks,
};

export type RichTextProps = {
  document: StoryblokRichTextDoc;
  /** Overrides for specific node or mark types. */
  components?: StoryblokReactRichTextComponentMap;
};

export function RichText({ document, components }: RichTextProps) {
  return (
    <StoryblokRichText
      document={document}
      components={{ ...DEFAULT_COMPONENTS, ...components }}
    />
  );
}
