const files = import.meta.glob<string>('./works/*.md', { query: '?raw', import: 'default', eager: true });

export function bodyText(name: string): string {
  const text = files[`./works/${name}.md`];
  if (text === undefined) throw new Error(`Missing work body: ${name}.md`);
  return text;
}
