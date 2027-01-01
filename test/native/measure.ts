import { StyleSheet, type ViewStyle } from 'react-native';
import { type Node, loadYoga } from 'yoga-layout/load';

type Host = { readonly type: string; readonly props: Record<string, unknown>; readonly children: readonly (Host | string)[] };
export type Placed = { readonly type: string; readonly name?: string; readonly x: number; readonly y: number; readonly width: number; readonly height: number };

const EDGES = { '': 8, Horizontal: 6, Vertical: 7, Left: 0, Top: 1, Right: 2, Bottom: 3 } as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Lays a screen out with the engine that a phone uses, set to do what React Native has it do. A browser differs here and there,
 * so what only goes wrong on a phone shows up here. Words are measured roughly.
 */
export async function measured(root: Host, screen: { width: number; height: number; top: number; bottom: number }): Promise<Placed[]> {
  const yoga = await loadYoga();
  const config = yoga.Config.create();
  config.setUseWebDefaults(false);
  // As React Native sets it for every app.
  config.setErrata(yoga.ERRATA_ALL);
  const kept: [Host, Node][] = [];
  const make = (host: Host, over: ViewStyle = {}): Node => {
    const node = yoga.Node.create(config);
    const style = { ...(StyleSheet.flatten(host.props.style as ViewStyle) ?? {}), ...over } as Record<string, unknown>;
    const { props } = host;
    if (host.type === 'RNSVGSvgView' || host.type === 'RNSVGSvgViewAndroid') { style.width ??= props.width ?? props.bbWidth; style.height ??= props.height ?? props.bbHeight; }
    const size = (key: string) => style[key] as number | `${number}%` | 'auto' | undefined;
    for (const key of ['width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight', 'flexBasis'] as const) {
      const v = typeof size(key) === 'string' && /^[0-9.]+$/.test(size(key) as string) ? Number(size(key)) : size(key);
      if (v !== undefined) (node[`set${cap(key)}` as 'setWidth'] as (v: unknown) => void).call(node, v);
    }
    for (const [edge, id] of Object.entries(EDGES)) {
      const [margin, padding, border] = [style[`margin${edge}`], style[`padding${edge}`], style[`border${edge}Width`]];
      if (margin !== undefined) node.setMargin(id, margin as number);
      if (padding !== undefined) node.setPadding(id, padding as number);
      if (border !== undefined) node.setBorder(id, border as number);
    }
    for (const [key, id] of [['inset', 8], ['left', 0], ['top', 1], ['right', 2], ['bottom', 3]] as const) if (style[key] !== undefined) node.setPosition(id, style[key] as number);
    if (style.position === 'absolute') node.setPositionType(yoga.POSITION_TYPE_ABSOLUTE);
    if (style.display === 'none') node.setDisplay(yoga.DISPLAY_NONE);
    if (style.flexDirection) node.setFlexDirection({ row: yoga.FLEX_DIRECTION_ROW, column: yoga.FLEX_DIRECTION_COLUMN, 'row-reverse': yoga.FLEX_DIRECTION_ROW_REVERSE, 'column-reverse': yoga.FLEX_DIRECTION_COLUMN_REVERSE }[style.flexDirection as string]!);
    if (style.flexWrap === 'wrap') node.setFlexWrap(yoga.WRAP_WRAP);
    if (style.gap !== undefined) node.setGap(yoga.GUTTER_ALL, style.gap as number);
    const align = { 'flex-start': yoga.ALIGN_FLEX_START, center: yoga.ALIGN_CENTER, 'flex-end': yoga.ALIGN_FLEX_END, stretch: yoga.ALIGN_STRETCH, baseline: yoga.ALIGN_BASELINE } as Record<string, number>;
    if (style.alignItems) node.setAlignItems(align[style.alignItems as string]);
    if (style.alignSelf) node.setAlignSelf(align[style.alignSelf as string] ?? yoga.ALIGN_AUTO);
    if (style.justifyContent) node.setJustifyContent(({ 'flex-start': yoga.JUSTIFY_FLEX_START, center: yoga.JUSTIFY_CENTER, 'flex-end': yoga.JUSTIFY_FLEX_END, 'space-between': yoga.JUSTIFY_SPACE_BETWEEN, 'space-around': yoga.JUSTIFY_SPACE_AROUND, 'space-evenly': yoga.JUSTIFY_SPACE_EVENLY } as Record<string, number>)[style.justifyContent as string]);
    if (style.flex !== undefined) node.setFlex(style.flex as number);
    if (style.flexGrow !== undefined) node.setFlexGrow(style.flexGrow as number);
    if (style.flexShrink !== undefined) node.setFlexShrink(style.flexShrink as number);
    if (style.aspectRatio !== undefined) node.setAspectRatio(Number(style.aspectRatio));
    kept.push([host, node]);
    if (host.type === 'Text') {
      const words = host.children.flatMap(function all(c): string[] { return typeof c === 'string' ? [c] : c.children.flatMap(all); }).join('');
      const [letter, line] = [(style.fontSize as number ?? 14) * 0.52, (style.lineHeight as number) ?? 20];
      node.setMeasureFunc((most, mode) => {
        const long = words.length * letter;
        const wide = mode === yoga.MEASURE_MODE_UNDEFINED ? long : mode === yoga.MEASURE_MODE_EXACTLY ? most : Math.min(long, most);
        return { width: wide, height: line * Math.max(1, props.numberOfLines ? Math.min(props.numberOfLines as number, Math.ceil(long / Math.max(1, wide))) : Math.ceil(long / Math.max(1, wide) - 0.001)) };
      });
      return node;
    }
    if (host.type.startsWith('RNSVG')) return node;
    if (host.type === 'RCTScrollView') node.setOverflow(yoga.OVERFLOW_SCROLL);
    host.children.forEach((child) => { if (typeof child !== 'string') node.insertChild(make(child, inside(child.type)), node.getChildCount()); });
    return node;
  };
  /** What a phone's own views do by themselves. */
  const inside = (type: string): ViewStyle => (type === 'RNCSafeAreaView' ? { paddingTop: screen.top, paddingBottom: screen.bottom } : type === 'RNSScreen' ? { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 } : {});
  const top = make(root, { width: screen.width, height: screen.height });
  top.calculateLayout(screen.width, screen.height, yoga.DIRECTION_LTR);
  const at = (node: Node): { x: number; y: number } => { const [p, up] = [node.getComputedLayout(), node.getParent()]; const from = up ? at(up) : { x: 0, y: 0 }; return { x: from.x + p.left, y: from.y + p.top }; };
  const all = kept.map(([{ type, props }, node]) => ({ type, name: props.testID as string | undefined, ...at(node), width: node.getComputedWidth(), height: node.getComputedHeight() }));
  top.freeRecursive();
  return all;
}
