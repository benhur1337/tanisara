/**
 * Builders for papacms-core PageDocument blocks, carrying tanisara's design
 * tokens so every seeded page speaks the same language. The CSS side of the
 * recipes used here (display serif, surfaces, pills, notices, text links)
 * lives in src/app/globals.css; SKILLS.md documents both.
 */
import type {
  ButtonNode,
  ColumnNode,
  ContainerBlockNode,
  FlexAlignItems,
  FlexJustifyContent,
  GalleryNode,
  HeadingNode,
  ImageNode,
  PageDocument,
  PageNode,
  ParagraphNode,
  RowNode,
  SectionNode,
  TextAlign,
} from "papacms-core";

/**
 * The owner's palette (olive, sun, marigold, orange, brown) on butter paper.
 * Sun, orange and tint are surfaces with dark ink on them; brown carries the
 * actions and notices; olive is the wordmark and small accents.
 */
export const color = {
  canvas: "#fffbec", // page paper (butter)
  tint: "#fff1c2", // pale yellow band
  sun: "#f4cb00", // bright yellow band (hero)
  marigold: "#f3b502", // hover accents
  orange: "#ec9701", // the booking band
  olive: "#a0a401", // wordmark, "in stock", accents
  brown: "#905301", // primary button, notices
  brownDark: "#6e3f00", // primary hover
  ink: "#33260f", // body text and ink rules (dark brown, never black)
  deep: "#1f1606", // headings, prices
  mid: "#6b5636", // captions, meta (not on sun or orange)
  hairline: "#dcc483", // quiet rules, chips
} as const;

/** The type scale: one neutral grotesque at 400/700, one serif moment. */
export const type = {
  display: { fontSize: "clamp(1.9rem, 1.4rem + 2vw, 37.44px)", fontWeight: "400" }, // serif recipe
  h2: { fontSize: "20px", fontWeight: "700" },
  h3: { fontSize: "18px", fontWeight: "700" },
  lead: { fontSize: "18px", fontWeight: "400" },
  title: { fontSize: "14.4px", fontWeight: "700" },
  body: { fontSize: "16px", fontWeight: "400" },
  bodyBold: { fontSize: "16px", fontWeight: "700" },
  small: { fontSize: "14px", fontWeight: "400" },
  caption: { fontSize: "12px", fontWeight: "400" },
} as const;

type TypeStyle = (typeof type)[keyof typeof type];

const id = (kind: string) => `${kind}-${crypto.randomUUID()}`;

const noBorder = { borderWidth: "0rem", borderColor: "#000000", borderRadius: "0rem" };

// ---------------------------------------------------------------- layout

export function page(children: PageNode[]): PageDocument {
  return {
    version: 1,
    root: {
      id: "root-section",
      type: "section",
      props: { name: "Main", width: "100%", height: "auto", ...noBorder, padding: "0rem", margin: "0rem", gap: "0rem" },
      children,
    } satisfies SectionNode,
  };
}

export type Surface = "canvas" | "tint" | "sun" | "orange";

/** The paint of each surface (the border-colour recipe keys on these). */
export const surfaceColor: Record<Surface, string> = {
  canvas: color.canvas,
  tint: color.tint,
  sun: color.sun,
  orange: color.orange,
};

/**
 * A full-width band holding a centred 1170px measure. `surface` paints the
 * band through the border-colour recipe.
 */
export function band(
  name: string,
  children: PageNode[],
  { surface = "canvas", padding = "40px 0px 30px", gap = "24px" }: { surface?: Surface; padding?: string; gap?: string } = {},
): ContainerBlockNode {
  return {
    id: id("container"),
    type: "container",
    props: {
      name,
      width: "100%",
      height: "auto",
      borderWidth: "0rem",
      borderColor: surfaceColor[surface],
      borderRadius: "0rem",
      padding,
      margin: "0rem",
      gap: "0rem",
    },
    children: [
      {
        id: id("container"),
        type: "container",
        props: {
          name: `${name} measure`,
          width: "min(100% - 40px, 1170px)",
          height: "auto",
          ...noBorder,
          padding: "0rem",
          margin: "0px auto",
          gap,
        },
        children,
      },
    ],
  };
}

type FlexOptions = {
  name?: string;
  align?: FlexAlignItems;
  justify?: FlexJustifyContent;
  gap?: string;
  padding?: string;
  margin?: string;
  border?: { width: string; color: string; radius?: string };
};

function flexProps(fallbackName: string, o: FlexOptions) {
  return {
    name: o.name ?? fallbackName,
    alignItems: o.align ?? "stretch",
    justifyContent: o.justify ?? "start",
    borderWidth: o.border?.width ?? "0rem",
    borderColor: o.border?.color ?? "#000000",
    borderRadius: o.border?.radius ?? "0rem",
    padding: o.padding ?? "0rem",
    margin: o.margin ?? "0rem",
    gap: o.gap ?? "16px",
  };
}

/** Side by side on desktop; stacks on phones (rows of 4+ keep 2-up). */
export function row(children: PageNode[], o: FlexOptions = {}): RowNode {
  return { id: id("row"), type: "row", props: flexProps("Row", { gap: "24px", ...o }), children };
}

export function column(children: PageNode[], o: FlexOptions = {}): ColumnNode {
  return { id: id("column"), type: "column", props: flexProps("Column", { gap: "12px", ...o }), children };
}

/** A column with a single ink hairline on top: MUJI's rule-as-separator. */
export function ruled(children: PageNode[], o: FlexOptions = {}): ColumnNode {
  return column(children, {
    gap: "4px",
    padding: "12px 0px 0px",
    ...o,
    border: { width: "1px 0px 0px 0px", color: color.hairline },
  });
}

/** A card outlined in ink: Aesop's hairline-equals-ink tile. */
export function card(children: PageNode[], o: FlexOptions = {}): ColumnNode {
  return column(children, { padding: "20px", gap: "12px", ...o, border: { width: "1px", color: color.ink } });
}

// ------------------------------------------------------------------ text

type TextOptions = { color?: string; align?: TextAlign; style?: TypeStyle };

function typography(style: TypeStyle, o: TextOptions, fallbackColor: string) {
  return {
    ...noBorder,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    textAlign: o.align ?? "left",
    color: o.color ?? fallbackColor,
  };
}

/** The page's one display-serif moment (weight 400 = serif recipe). */
export function display(text: string, o: TextOptions = {}): HeadingNode {
  return { id: id("heading"), type: "heading", props: { text, ...typography(type.display, o, color.deep) } };
}

export function heading(text: string, o: TextOptions = {}): HeadingNode {
  return { id: id("heading"), type: "heading", props: { text, ...typography(o.style ?? type.h2, o, color.deep) } };
}

export function text(value: string, o: TextOptions = {}): ParagraphNode {
  return { id: id("paragraph"), type: "paragraph", props: { text: value, ...typography(o.style ?? type.body, o, color.ink) } };
}

export function caption(value: string, o: TextOptions = {}): ParagraphNode {
  return text(value, { style: type.caption, color: color.mid, ...o });
}

/** Split a multi-paragraph field (blank-line separated) into paragraphs. */
export function prose(value: string, o: TextOptions = {}): ParagraphNode[] {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => text(part, o));
}

/**
 * MUJI category chip: a pill with a quiet hairline. `strong` outlines it in
 * ink (use on sun/orange bands), `olive` and `brown` are status badges.
 */
export function chip(value: string, o: { tone?: "quiet" | "strong" | "olive" | "brown" } = {}): ParagraphNode {
  const border = { quiet: color.hairline, strong: color.ink, olive: color.olive, brown: color.brown }[o.tone ?? "quiet"];
  return {
    id: id("paragraph"),
    type: "paragraph",
    props: {
      text: value,
      borderWidth: "1px",
      borderColor: border,
      borderRadius: "9999px",
      fontSize: "12px",
      fontWeight: o.tone === "olive" || o.tone === "brown" ? "700" : "400",
      textAlign: "left",
      color: o.tone === "brown" ? color.brown : color.ink,
    },
  };
}

/** A boxed note in brown: route updates, "to be confirmed", samples. */
export function notice(value: string): ParagraphNode {
  return {
    id: id("paragraph"),
    type: "paragraph",
    props: {
      text: value,
      borderWidth: "1px",
      borderColor: color.brown,
      borderRadius: "0rem",
      fontSize: "14px",
      fontWeight: "400",
      textAlign: "left",
      color: color.brown,
    },
  };
}

// --------------------------------------------------------------- actions

function buttonNode(
  label: string,
  href: string,
  props: Omit<ButtonNode["props"], "text" | "href" | "textAlign" | "fontSize" | "fontWeight"> & {
    fontSize?: string;
    fontWeight?: string;
  },
): ButtonNode {
  return {
    id: id("button"),
    type: "button",
    props: { text: label, href, textAlign: "center", fontSize: "14.4px", fontWeight: "700", ...props },
  };
}

/** Brown fill, canvas label (the one primary action: booking). */
export function primary(label: string, href: string): ButtonNode {
  return buttonNode(label, href, {
    color: color.canvas,
    backgroundColor: color.brown,
    hoverColor: color.canvas,
    hoverBackgroundColor: color.brownDark,
    borderWidth: "1px",
    borderColor: color.brown,
    borderRadius: "0rem",
  });
}

/** Outlined in ink on the surface it sits on; fills marigold on hover. */
export function secondary(label: string, href: string, surface: Surface = "canvas"): ButtonNode {
  return buttonNode(label, href, {
    color: color.deep,
    backgroundColor: surfaceColor[surface],
    hoverColor: color.deep,
    hoverBackgroundColor: surface === "sun" || surface === "orange" ? color.canvas : color.marigold,
    borderWidth: "1px",
    borderColor: color.deep,
    borderRadius: "0rem",
  });
}

/** Near-black button with a yellow label, for the orange band. */
export function onOrange(label: string, href: string): ButtonNode {
  return buttonNode(label, href, {
    color: color.sun,
    backgroundColor: color.deep,
    hoverColor: color.deep,
    hoverBackgroundColor: color.canvas,
    borderWidth: "1px",
    borderColor: color.deep,
    borderRadius: "0rem",
  });
}

/** An underlined inline link (text-link recipe: surface colour, no border). */
export function link(
  label: string,
  href: string,
  o: { surface?: Surface; tone?: "ink" | "brown"; size?: string; weight?: string } = {},
): ButtonNode {
  const background = surfaceColor[o.surface ?? "canvas"];
  const tone = o.tone === "brown" ? color.brown : color.ink;
  return buttonNode(label, href, {
    fontSize: o.size ?? "14.4px",
    fontWeight: o.weight ?? "700",
    color: tone,
    backgroundColor: background,
    hoverColor: color.brown,
    hoverBackgroundColor: background,
    borderWidth: "0rem",
    borderColor: background,
    borderRadius: "0rem",
  });
}

// ----------------------------------------------------------------- media

/** A photograph at the 2px catalogue corner; width/height set the ratio. */
export function photo(src: string, alt: string, ratio: [number, number] = [4, 3]): ImageNode {
  return {
    id: id("image"),
    type: "image",
    props: {
      src,
      alt,
      width: ratio[0] * 300,
      height: ratio[1] * 300,
      objectFit: "cover",
      borderWidth: "0rem",
      borderColor: "#000000",
      borderRadius: "2px",
    },
  };
}

export function gallery(images: { src: string; alt: string }[], height = "28rem"): GalleryNode {
  return {
    id: id("gallery"),
    type: "gallery",
    props: {
      images: images.map((image) => ({ id: id("gallery-image"), ...image })),
      width: "100%",
      height,
      objectFit: "cover",
      autoplay: false,
      interval: 5,
      showArrows: true,
      showDots: true,
      borderWidth: "0rem",
      borderColor: "#000000",
      borderRadius: "2px",
    },
  };
}

export function form(formId: number): PageNode {
  return { id: id("form"), type: "form", props: { formId } };
}
