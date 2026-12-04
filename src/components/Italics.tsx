/** Renders text where *asterisk-wrapped* segments are italic. Nothing else is parsed. */
export function Italics({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return <>{parts.map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : part))}</>;
}
