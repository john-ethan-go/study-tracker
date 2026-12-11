export interface StudySpot {
  id: string;
  code: string;
  name: string;
  label: string;
  building: string;
  shortDesc: string;
  availableSeats: number;
  totalSeats: number;
  tags: string[];
  hasOutlets: boolean;
  isQuiet: boolean;
  status: "available" | "full";
  coords: { x: number; y: number; w: number; h: number };
}

export const SPOTS: StudySpot[] = [
  {
    id: "stan-grad",
    code: "M",
    name: "Library study area",
    label: "Stan-Grad",
    building: "M - STAN GRAD CENTRE",
    shortDesc: "Outlets • Quiet",
    availableSeats: 8,
    totalSeats: 24,
    tags: ["Power Outlets", "Quiet Space", "Desk Seating"],
    hasOutlets: true,
    isQuiet: true,
    status: "available",
    coords: { x: 146, y: 113, w: 49, h: 63 },
  },
  {
    id: "aldred",
    code: "C",
    name: "Aldred Centre",
    label: "Aldred",
    building: "C - ALDRED CENTRE",
    shortDesc: "No outlets • Social",
    availableSeats: 12,
    totalSeats: 30,
    tags: ["No Outlets", "Social Area", "Natural Light"],
    hasOutlets: false,
    isQuiet: false,
    status: "available",
    coords: { x: 170, y: 37, w: 48, h: 41 },
  },
  {
    id: "senator-burns",
    code: "N",
    name: "Senator Burns Building",
    label: "Senator Burns",
    building: "N - SENATOR BURNS BUILDING",
    shortDesc: "Outlets • Social",
    availableSeats: 5,
    totalSeats: 20,
    tags: ["Power Outlets", "Social Area", "Café Nearby"],
    hasOutlets: true,
    isQuiet: false,
    status: "available",
    coords: { x: 237, y: 163, w: 47, h: 54 },
  },
  {
    id: "johnson-cobbe",
    code: "K",
    name: "Johnson-Cobbe Energy Centre",
    label: "Johnson-Cobbe",
    building: "K - JOHNSON-COBBE ENERGY CENTRE",
    shortDesc: "Outlets • Social",
    availableSeats: 0,
    totalSeats: 15,
    tags: ["Power Outlets", "Group Tables"],
    hasOutlets: true,
    isQuiet: false,
    status: "full",
    coords: { x: 99, y: 112, w: 44, h: 27 },
  },
  {
    id: "john-ware",
    code: "E",
    name: "John Ware",
    label: "John Ware",
    building: "E - JOHN WARE",
    shortDesc: "No outlets • Social",
    availableSeats: 12,
    totalSeats: 30,
    tags: ["No Outlets", "Social Area", "Natural Light"],
    hasOutlets: false,
    isQuiet: false,
    status: "available",
    coords: { x: 204, y: 95, w: 45, h: 49 },
  },
];