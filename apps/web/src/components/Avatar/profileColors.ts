export const profileColors = {
  violet: { label: "Violeta", background: "bg-profile-violet" },
  indigo: { label: "Índigo", background: "bg-profile-indigo" },
  teal: { label: "Petróleo", background: "bg-profile-teal" },
  plum: { label: "Ciruela", background: "bg-profile-plum" },
  fuchsia: { label: "Fucsia", background: "bg-profile-fuchsia" },
  orange: { label: "Naranja", background: "bg-profile-orange" },
};

export type ProfileColor = keyof typeof profileColors;

export const profileColorNames = Object.keys(profileColors) as ProfileColor[];
