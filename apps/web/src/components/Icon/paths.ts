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
  shop: [
    { d: "M3 10.5 5.25 4h13.5L21 10.5Z" },
    { d: "M4.75 10.5v10h14.5v-10", butt: true },
    { d: "M9.5 20v-5.5h5V20", butt: true },
  ],
  orders: [{ d: "M5 3.5h14v17H5Z" }, { d: "M8.5 8.5h7M8.5 12.5h7M8.5 16.5h3.5", butt: true }],
  more: [{ d: "M4 10.75h2.5v2.5H4ZM10.75 10.75h2.5v2.5h-2.5ZM17.5 10.75H20v2.5h-2.5Z" }],
  plus: [{ d: "M12 4.5v15M4.5 12h15" }],
  minus: [{ d: "M4.5 12h15" }],
  "arrow-up": [{ d: "M12 20V6.5", butt: true }, { d: "M6.5 11 12 5.5l5.5 5.5" }],
  "arrow-down": [{ d: "M12 4v13.5", butt: true }, { d: "m6.5 13 5.5 5.5 5.5-5.5" }],
  box: [{ d: "M2.5 4.5h19V9h-19Z" }, { d: "M4.5 9v10.5h15V9" }, { d: "M9.5 13h5" }],
  tag: [{ d: "M3.5 3.5H12l8.5 8.5-8.5 8.5L3.5 12Z" }, { d: "M7.625 8.5h1.75", butt: true }],
  cards: [{ d: "M4 4h6.5v6.5H4ZM13.5 4H20v6.5h-6.5ZM4 13.5h6.5V20H4ZM13.5 13.5H20V20h-6.5Z" }],
  table: [{ d: "M3.5 5h17v14h-17ZM3.5 9.75h17M3.5 14.5h17M9.5 9.75V19" }],
  list: [{ d: "M3.5 6h17M3.5 12h17M3.5 18h17" }],
  columns: [{ d: "M3 4h4.5v16H3ZM9.75 4h4.5v11h-4.5ZM16.5 4H21v7h-4.5Z" }],
  dollar: [
    { d: "M17.5 8V7.25L15.5 5.25h-7l-2 2v2.75l2 2h7l2 2v2.75l-2 2h-7l-2-2V16M12 2.5v2.75M12 18.75v2.75" },
  ],
  euro: [{ d: "M19 6.5l-2-2h-5L8 8.5v7l4 4h5l2-2M4.5 10.25H14M4.5 13.75H13" }],
  bolivar: [
    { d: "M3 5h5.5l2 2v2.75l-2 2H3ZM8.5 11.75l2.5 2V17l-2 2H3v-7.25" },
    { d: "M21 11.25h-4.5L15 12.75v.9L16.5 15h3l1.5 1.5v1L19.5 19H15" },
  ],
  eye: [{ d: "M1.75 12 7 5.5h10l5.25 6.5L17 18.5H7Z" }, { d: "M9.75 9.75h4.5v4.5h-4.5Z" }],
  pencil: [{ d: "M4 20v-4.5L15.5 4 20 8.5 8.5 20Z" }, { d: "m12.5 7 4.5 4.5", butt: true }],
  gear: [{ d: "M10.13 5.25L10.35 2.39L13.65 2.39L13.87 5.25L15.45 5.91L17.63 4.04L19.96 6.37L18.09 8.55L18.75 10.13L21.61 10.35L21.61 13.65L18.75 13.87L18.09 15.45L19.96 17.63L17.63 19.96L15.45 18.09L13.87 18.75L13.65 21.61L10.35 21.61L10.13 18.75L8.55 18.09L6.37 19.96L4.04 17.63L5.91 15.45L5.25 13.87L2.39 13.65L2.39 10.35L5.25 10.13L5.91 8.55L4.04 6.37L6.37 4.04L8.55 5.91Z" }, { d: "M9.75 9.75h4.5v4.5h-4.5Z" }],
  exchange: [{ d: "M4 8h15M16 4.5 19.5 8 16 11.5M20 16H5M8 12.5 4.5 16 8 19.5" }],
} satisfies Record<string, IconPath[]>;

export type IconName = keyof typeof iconPaths;

export const iconNames = Object.keys(iconPaths) as IconName[];
