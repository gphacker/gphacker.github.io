export interface ElProps {
  readonly class?: string;
  readonly attrs?: Readonly<Record<string, string>>;
  readonly text?: string;
}

export type Child = Node | null | false | undefined;

/**
 * Creates an element. Text is only ever set through textContent, so content
 * that looks like markup renders literally.
 */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElProps = {},
  children: readonly Child[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.class) node.className = props.class;
  for (const [name, value] of Object.entries(props.attrs ?? {})) node.setAttribute(name, value);
  if (props.text !== undefined) node.textContent = props.text;
  for (const child of children) {
    if (child) node.append(child);
  }
  return node;
}

/** An external link that opens in a new tab without giving it access to this page. */
export function externalLink(href: string, text: string, className?: string): HTMLAnchorElement {
  return el('a', { class: className, text, attrs: { href, target: '_blank', rel: 'noopener noreferrer' } });
}

/** Section kicker: "<b>01</b> Featured project". */
export function kicker(num: string | null, label: string): HTMLDivElement {
  return el('div', { class: 'kicker' }, [num ? el('b', { text: num }) : null, document.createTextNode(label)]);
}

/** Heading with one emphasised (serif italic) phrase: before <em>em</em> after. */
export function emHeading<K extends 'h1' | 'h2'>(tag: K, className: string, before: string, em: string, after = ''): HTMLElementTagNameMap[K] {
  return el(tag, { class: className }, [document.createTextNode(before), el('em', { text: em }), after ? document.createTextNode(after) : null]);
}
