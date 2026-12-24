export type IconPath = { d: string; butt?: boolean; dashed?: boolean };

const hexagon = "M12 2.5 20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5Z";
const hexagonFromSide = "M20.5 12v4.75L12 21.5l-8.5-4.75v-9.5L12 2.5l8.5 4.75Z";
const dot = (y: number): IconPath => ({ d: `M11.125 ${y}h1.75`, butt: true });

export const iconPaths = {
  "alert-error": [{ d: hexagon }, { d: "M12 7v5.5" }, dot(16.375)],
  "alert-warning": [{ d: "M12 2.5 22 20H2Z" }, { d: "M12 9v4.25" }, dot(16.625)],
  "alert-info": [{ d: hexagon }, dot(7.625), { d: "M12 11v6" }],
  "status-success": [{ d: hexagon }, { d: "m8 12.25 3 3 5.5-6" }],
  "status-pending": [{ d: hexagon }, { d: "M12 7.5V12l3.5 2.25" }],
  "status-to-send": [
    { d: hexagonFromSide, dashed: true },
    { d: "M12 16.5V9.25", butt: true },
    { d: "M8.75 11.25 12 8l3.25 3.25" },
  ],
  "arrow-left": [{ d: "M20 12H6.5", butt: true }, { d: "M11 6.5 5.5 12l5.5 5.5" }],
  "arrow-right": [{ d: "M4 12h13.5", butt: true }, { d: "m13 6.5 5.5 5.5-5.5 5.5" }],
  check: [{ d: "m4.5 12.5 5 5 10-11" }],
  close: [{ d: "m6 6 12 12M18 6 6 18" }],
  mail: [{ d: "M3 5.5h18v13H3Z" }, { d: "M3.5 6.25 12 12.5l8.5-6.25", butt: true }],
  home: [{ d: "M3.5 10.5 12 3.5l8.5 7v10h-17Z" }, { d: "M9.5 20.5v-6h5v6", butt: true }],
  team: [
    { d: "M5.5 5H12v6.5H5.5Z" },
    { d: "M2 20v-2.75L4.75 15h8l2.75 2.25V20" },
    { d: "M15.5 5h3v6.5h-3" },
    { d: "M18 15h1.5l2.5 2.25V20" },
  ],
  user: [{ d: "M8.5 4.5h7v7h-7Z" }, { d: "M4 20.5v-3l3-2.5h10l3 2.5v3" }],
  "sign-out": [{ d: "M12 4H4.5v16H12" }, { d: "M9.5 12H19", butt: true }, { d: "M15.5 7.5 20 12l-4.5 4.5" }],
  plus: [{ d: "M12 4.5v15M4.5 12h15" }],
  minus: [{ d: "M4.5 12h15" }],
} satisfies Record<string, IconPath[]>;

export type IconName = keyof typeof iconPaths;

export const iconNames = Object.keys(iconPaths) as IconName[];
