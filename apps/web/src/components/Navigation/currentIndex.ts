export function currentIndex(hrefs: string[], pathname: string) {
  const matches = hrefs.filter((href) => pathname === href || pathname.startsWith(`${href}/`));
  const closest = matches.sort((a, b) => b.length - a.length)[0];
  return closest === undefined ? -1 : hrefs.indexOf(closest);
}
