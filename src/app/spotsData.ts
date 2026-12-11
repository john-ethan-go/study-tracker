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
    coords: { x: 156, y: 113, w: 58, h: 68 },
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
    coords: { x: 171, y: 35, w: 51, h: 46 },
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
    coords: { x: 225, y: 162, w: 54, h: 55 },
  },
  {
    id: "johnson-cobbe",
    code: "N",
    name: "Johnson-Cobbe Energy Centre",
    label: "Johnson-Cobbe",
    building: "N - JOHNSON-COBBE ENERGY CENTRE",
    shortDesc: "Outlets • Social",
    availableSeats: 0,
    totalSeats: 15,
    tags: ["Power Outlets", "Group Tables"],
    hasOutlets: true,
    isQuiet: false,
    status: "full",
    coords: { x: 101, y: 107, w: 47, h: 31 },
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
    coords: { x: 198, y: 94, w: 47, h: 51 },
  },
];