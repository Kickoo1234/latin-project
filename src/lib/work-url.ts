export interface WorkLocation {
  work: string | null;
  part: string | null;
}

export function readWorkLocation(search: string): WorkLocation {
  const params = new URLSearchParams(search);
  return { work: params.get('work'), part: params.get('part') };
}

export function hrefWithWork(href: string, work: string, part?: string): string {
  const url = new URL(href);
  url.searchParams.set('work', work);
  if (part) url.searchParams.set('part', part);
  else url.searchParams.delete('part');
  return url.toString();
}

export function hrefWithoutWork(href: string): string {
  const url = new URL(href);
  url.searchParams.delete('work');
  url.searchParams.delete('part');
  return url.toString();
}
