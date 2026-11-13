// Synthetic records for the public, in-memory product demonstration.
export const demoMembers = [
  { id: "m1", name: "Lucas Martín", initials: "LM", discipline: "BJJ", active: true, location: 0, paid: true, due: 6500, paidOn: "2026-10-01", renewsOn: "2026-11-01", classes: 46, belt: 1 },
  { id: "m2", name: "Sofía Costa", initials: "SC", discipline: "Judo", active: true, location: 0, paid: true, due: 5500, paidOn: "2026-10-03", renewsOn: "2026-11-03", classes: 28, belt: 3 },
  { id: "m3", name: "Álex Vidal", initials: "AV", discipline: "BJJ", active: true, location: 0, paid: false, due: 6500, paidOn: null, renewsOn: "2026-11-01", classes: 18, belt: 0 },
  { id: "m4", name: "Clara Soler", initials: "CS", discipline: "Muay Thai", active: false, location: 0, paid: true, due: 4500, paidOn: "2026-10-02", renewsOn: null, classes: 35, belt: null },
  { id: "m5", name: "Hugo Ríos", initials: "HR", discipline: "BJJ", active: true, location: 0, paid: true, due: 6500, paidOn: "2026-10-05", renewsOn: "2026-11-05", classes: 82, belt: 2 },
  { id: "m6", name: "Emma Walsh", initials: "EW", discipline: "BJJ", active: true, location: 1, paid: true, due: 7500, paidOn: "2026-10-01", renewsOn: "2026-11-01", classes: 51, belt: 1 },
  { id: "m7", name: "Liam Kelly", initials: "LK", discipline: "Judo", active: true, location: 1, paid: false, due: 6000, paidOn: null, renewsOn: "2026-11-01", classes: 24, belt: 3 },
  { id: "m8", name: "Olivia Byrne", initials: "OB", discipline: "Grappling", active: true, location: 1, paid: true, due: 7000, paidOn: "2026-10-04", renewsOn: "2026-11-04", classes: 39, belt: null },
  { id: "m9", name: "Noah Ryan", initials: "NR", discipline: "BJJ", active: false, location: 1, paid: true, due: 7500, paidOn: "2026-10-02", renewsOn: null, classes: 12, belt: 0 },
];

export const demoDate = "2026-10-16";

const todaySessions = [
  { id: "c1", name: "BJJ Fundamentals", time: "17:30", end: "18:30", teacher: "Daniel", location: 0, capacity: 24, kind: "bjj" },
  { id: "c2", name: "Judo", time: "18:45", end: "19:45", teacher: "Marta", location: 0, capacity: 20, kind: "judo" },
  { id: "c3", name: "Muay Thai", time: "20:00", end: "21:00", teacher: "Daniel", location: 0, capacity: 16, kind: "grappling" },
  { id: "c4", name: "BJJ Fundamentals", time: "18:00", end: "19:00", teacher: "Sean", location: 1, capacity: 20, kind: "bjj" },
  { id: "c5", name: "Judo", time: "19:15", end: "20:15", teacher: "Aoife", location: 1, capacity: 16, kind: "judo" },
];

export const demoSessions = [
  { ...todaySessions[0], id: "c6", date: "2026-10-12" },
  { ...todaySessions[1], id: "c7", date: "2026-10-14" },
  { ...todaySessions[3], id: "c8", date: "2026-10-12" },
  ...todaySessions.map(session => ({ ...session, date: demoDate })),
];

export const demoStock = [
  { gis: 8, belts: 12, sale: 7500 },
  { gis: 5, belts: 7, sale: 6500 },
];
