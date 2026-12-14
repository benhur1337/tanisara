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

export const color = {
  canvas: "#fffef2", // page paper (Aesop cream)
  taupe: "#f7ecdd", // warm band surface
  panel: "#242424", // graphite panel surface
  ink: "#3c3c43", // body text and ink rules (MUJI warm graphite)
  deep: "#1d1d1f", // headings, prices, button hover
  mid: "#666666", // captions, meta
  onInk: "#fffef2", // text on graphite
  hairline: "#c4c4c6", // quiet rules, chips
  mark: "#7f0019", // the one brand red: wordmark, notices, badges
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

export type Surface = "canvas" | "taupe" | "panel";

/**
 * A full-width band holding a centred 1170px measure. `surface` paints the
 * band through the border-colour recipe (taupe or graphite).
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
      borderColor: surface === "taupe" ? color.taupe : surface === "panel" ? color.panel : color.canvas,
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

/** MUJI category chip: canvas pill with a quiet hairline. */
export function chip(value: string, o: { tone?: "quiet" | "mark" } = {}): ParagraphNode {
  const tone = o.tone === "mark" ? color.mark : color.hairline;
  return {
    id: id("paragraph"),
    type: "paragraph",
    props: {
      text: value,
      borderWidth: "1px",
      borderColor: tone,
      borderRadius: "9999px",
      fontSize: "12px",
      fontWeight: "400",
      textAlign: "left",
      color: o.tone === "mark" ? color.mark : color.ink,
    },
  };
}

/** A boxed note in brand red: route updates, "to be confirmed", samples. */
export function notice(value: string): ParagraphNode {
  return {
    id: id("paragraph"),
    type: "paragraph",
    props: {
      text: value,
      borderWidth: "1px",
      borderColor: color.mark,
      borderRadius: "0rem",
      fontSize: "14px",
      fontWeight: "400",
      textAlign: "left",
      color: color.mark,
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

/** Graphite fill, cream label (Aesop primary). One per view, for booking. */
export function primary(label: string, href: string): ButtonNode {
  return buttonNode(label, href, {
    color: color.onInk,
    backgroundColor: color.ink,
    hoverColor: color.onInk,
    hoverBackgroundColor: color.deep,
    borderWidth: "0rem",
    borderColor: color.ink,
    borderRadius: "0rem",
  });
}

/** Outlined in ink on the surface it sits on. */
export function secondary(label: string, href: string, surface: Surface = "canvas"): ButtonNode {
  const background = surface === "taupe" ? color.taupe : color.canvas;
  return buttonNode(label, href, {
    color: color.deep,
    backgroundColor: background,
    hoverColor: color.onInk,
    hoverBackgroundColor: color.deep,
    borderWidth: "1px",
    borderColor: color.deep,
    borderRadius: "0rem",
  });
}

/** Cream button for graphite panels (keeps a 1px rule, so it is not a link). */
export function onPanel(label: string, href: string): ButtonNode {
  return buttonNode(label, href, {
    color: color.deep,
    backgroundColor: color.canvas,
    hoverColor: color.deep,
    hoverBackgroundColor: color.taupe,
    borderWidth: "1px",
    borderColor: color.canvas,
    borderRadius: "0rem",
  });
}

/** An underlined inline link (text-link recipe: surface colour, no border). */
export function link(
  label: string,
  href: string,
  o: { surface?: Surface; tone?: "ink" | "mark"; size?: string; weight?: string } = {},
): ButtonNode {
  const background = o.surface === "taupe" ? color.taupe : color.canvas;
  const tone = o.tone === "mark" ? color.mark : color.ink;
  return buttonNode(label, href, {
    fontSize: o.size ?? "14.4px",
    fontWeight: o.weight ?? "700",
    color: tone,
    backgroundColor: background,
    hoverColor: color.deep,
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
