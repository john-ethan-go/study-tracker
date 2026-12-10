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
    coords: { x: 135, y: 115, w: 65, h: 65 },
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
    coords: { x: 55, y: 55, w: 60, h: 45 },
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
    coords: { x: 55, y: 130, w: 55, h: 40 },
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
    coords: { x: 215, y: 145, w: 55, h: 55 },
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
    coords: { x: 220, y: 40, w: 60, h: 45 },
  },
];