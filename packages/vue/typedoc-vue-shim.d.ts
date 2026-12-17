// TypeDoc runs plain TypeScript, which cannot read .vue files. The public types
// of the components are explicit in the entry points, so a shim is enough.
declare module '*.vue' {
  const component: unknown;
  export default component;
}
