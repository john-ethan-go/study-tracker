"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Navigation,
  QrCode,
  CheckCircle2,
  User,
  Settings,
  LogIn,
} from "lucide-react";
import { SPOTS } from "./spotsData";


type FilterType = "all" | "available" | "outlets" | "quiet";

interface TransitStop {
  id: string;
  type: "bus" | "train";
  name: string;
  x: number;
  y: number;
}

const TRANSIT_STOPS: TransitStop[] = [
  { id: "train-sait", type: "train", name: "SAIT/AUArts/Jubilee CTrain station", x: 118, y: 225 },
  { id: "bus-west", type: "bus", name: "Bus stop (14 Street NW)", x: 30, y: 102 },
  { id: "bus-south", type: "bus", name: "Bus stop (16 Avenue NW)", x: 205, y: 27 },
  { id: "bus-north-east", type: "bus", name: "Bus stop (east campus)", x: 306, y: 208 },
  { id: "bus-east", type: "bus", name: "Bus stop (south-east campus)", x: 307, y: 224 },
];

function TransitMarker({ stop }: { stop: TransitStop }) {
  const { x, y } = stop;
  const color = stop.type === "train" ? "#0879ad" : "#2563eb";
  return (
    <g>
      <title>{stop.name}</title>
      <circle cx={x} cy={y} r="7" fill={color} stroke="#ffffff" strokeWidth="2" />
      {/* vehicle body */}
      <rect x={x - 3.5} y={y - 3.5} width="7" height="7" rx="1.5" fill="#ffffff" />
      {/* windshield */}
      <rect x={x - 2.5} y={y - 2.5} width="5" height="2.5" rx="0.5" fill={color} />
      {/* wheels / headlights */}
      <circle cx={x - 1.8} cy={y + 2} r="0.8" fill={color} />
      <circle cx={x + 1.8} cy={y + 2} r="0.8" fill={color} />
    </g>
  );
}

type MapPoint = { x: number; y: number };

const WALK_NODES: Record<string, MapPoint> = {
  station: { x: 118, y: 225 },
  stationPath: { x: 137, y: 207 },
  southPath: { x: 151, y: 187 },
  centralHub: { x: 168, y: 177 },
  heritageWalk: { x: 168, y: 155 },
  centralWalk: { x: 183, y: 143 },
  northWalk: { x: 183, y: 118 },
  northGate: { x: 183, y: 84 },
  aldredEntrance: { x: 193, y: 82 },
  stanEntrance: { x: 168, y: 109 },
  johnsonWalk: { x: 152, y: 144 },
  johnsonEntrance: { x: 142, y: 125 },
  eastWalk: { x: 198, y: 177 },
  johnWareWalk: { x: 198, y: 153 },
  johnWareEntrance: { x: 211, y: 148 },
  senatorWalk: { x: 220, y: 177 },
  senatorEntrance: { x: 232, y: 190 },
  westEntrance: { x: 39, y: 116 },
  westWalk: { x: 76, y: 116 },
  westJunction: { x: 76, y: 150 },
  westConnector: { x: 126, y: 150 },
  garageEntrance: { x: 184, y: 215 },
  garagePath: { x: 176, y: 195 },
};

const WALK_EDGES: [string, string][] = [
  ["station", "stationPath"],
  ["stationPath", "southPath"],
  ["southPath", "centralHub"],
  ["centralHub", "heritageWalk"],
  ["heritageWalk", "centralWalk"],
  ["centralWalk", "northWalk"],
  ["northWalk", "northGate"],
  ["northGate", "aldredEntrance"],
  ["northWalk", "stanEntrance"],
  ["heritageWalk", "johnsonWalk"],
  ["johnsonWalk", "johnsonEntrance"],
  ["centralHub", "eastWalk"],
  ["eastWalk", "johnWareWalk"],
  ["johnWareWalk", "johnWareEntrance"],
  ["eastWalk", "senatorWalk"],
  ["senatorWalk", "senatorEntrance"],
  ["westEntrance", "westWalk"],
  ["westWalk", "westJunction"],
  ["westJunction", "westConnector"],
  ["westConnector", "johnsonWalk"],
  ["garageEntrance", "garagePath"],
  ["garagePath", "southPath"],
];

const ORIGINS = [
  { id: "station", label: "SAIT/AUArts/Jubilee CTrain Station" },
  { id: "westEntrance", label: "14 Street NW campus entrance" },
  { id: "garageEntrance", label: "P6 parking garage" },
];

const DESTINATION_NODES: Record<string, string> = {
  "stan-grad": "stanEntrance",
  aldred: "aldredEntrance",
  "senator-burns": "senatorEntrance",
  "johnson-cobbe": "johnsonEntrance",
  "john-ware": "johnWareEntrance",
};

type WalkingRoute = {
  path: string;
  end: MapPoint;
  minutes: number;
  steps: string[];
};

function getWalkingRoute(originId: string, spotId: string): WalkingRoute {
  const destinationId = DESTINATION_NODES[spotId];
  const empty: WalkingRoute = { path: "", end: { x: 0, y: 0 }, minutes: 0, steps: [] };
  if (!destinationId) return empty;

  const distance = new Map<string, number>([[originId, 0]]);
  const previous = new Map<string, string>();
  const remaining = new Set(Object.keys(WALK_NODES));

  while (remaining.size > 0) {
    let current: string | undefined;
    for (const candidate of remaining) {
      if (distance.has(candidate) && (current === undefined || distance.get(candidate)! < distance.get(current)!)) {
        current = candidate;
      }
    }
    if (current === undefined || current === destinationId) break;
    remaining.delete(current);

    for (const [a, b] of WALK_EDGES) {
      const neighbor = a === current ? b : b === current ? a : undefined;
      if (!neighbor || !remaining.has(neighbor)) continue;
      const from = WALK_NODES[current];
      const to = WALK_NODES[neighbor];
      const nextDistance = distance.get(current)! + Math.hypot(to.x - from.x, to.y - from.y);
      if (nextDistance < (distance.get(neighbor) ?? Infinity)) {
        distance.set(neighbor, nextDistance);
        previous.set(neighbor, current);
      }
    }
  }

  if (!distance.has(destinationId)) return empty;
  const routeIds = [destinationId];
  while (routeIds[0] !== originId) {
    const parent = previous.get(routeIds[0]);
    if (!parent) return empty;
    routeIds.unshift(parent);
  }

  const points = routeIds.map((id) => WALK_NODES[id]);
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  const headings = points.slice(1).map((point, index) => {
    const before = points[index];
    const dx = point.x - before.x;
    const dy = point.y - before.y;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "east" : "west") : (dy > 0 ? "south" : "north");
  }).filter((heading, index, all) => index === 0 || heading !== all[index - 1]);

  const origin = ORIGINS.find((candidate) => candidate.id === originId) ?? ORIGINS[0];
  const destination = SPOTS.find((spot) => spot.id === spotId);
  const steps = [
    `Start at ${origin.label} and follow the campus walkways.`,
    ...headings.map((heading, index) => index === 0
      ? `Continue ${heading} along the marked path.`
      : `At the walkway junction, turn ${heading}.`),
    `Arrive at ${destination?.label ?? "your selected study space"}.`,
  ];

  return {
    path,
    end: WALK_NODES[destinationId],
    minutes: Math.max(2, Math.round(distance.get(destinationId)! / 24)),
    steps,
  };
}

export default function ResponsiveStudyTracker() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedId, setSelectedId] = useState<string>("stan-grad");
  const [originId, setOriginId] = useState<string>("station");
  const [activeTab, setActiveTab] = useState<"explore" | "directions" | "checkin">("explore");

  // Synced states from localStorage
  const [activeVisit, setActiveVisit] = useState<{ table: string; endsAt: number } | null>(null);
  const [studentName, setStudentName] = useState<string | null>(null);

  useEffect(() => {
    function syncState() {
      // 1. Check active QR check-in from ScanPage
      const savedVisit = localStorage.getItem("study-tracker-camera-demo");
      if (savedVisit) {
        const parsed = JSON.parse(savedVisit);
        setActiveVisit(parsed.endsAt > Date.now() ? parsed : null);
      } else {
        setActiveVisit(null);
      }

      // 2. Check logged-in student from LoginPage
      const savedStudent = localStorage.getItem("loggedInStudent");
      if (savedStudent) {
        const parsedStudent = JSON.parse(savedStudent);
        setStudentName(parsedStudent.name);
      } else {
        setStudentName(null);
      }
    }

    syncState();
    window.addEventListener("storage", syncState);
    window.addEventListener("focus", syncState);
    return () => {
      window.removeEventListener("storage", syncState);
      window.removeEventListener("focus", syncState);
    };
  }, []);

  const filteredSpots = useMemo(() => {
    return SPOTS.filter((spot) => {
      if (filter === "available") return spot.availableSeats > 0;
      if (filter === "outlets") return spot.hasOutlets;
      if (filter === "quiet") return spot.isQuiet;
      return true;
    });
  }, [filter]);

  const activeSpot = useMemo(() => {
    return SPOTS.find((s) => s.id === selectedId) || SPOTS[0];
  }, [selectedId]);
  const activeRoute = useMemo(() => getWalkingRoute(originId, activeSpot.id), [originId, activeSpot.id]);

  const checkedIn = Boolean(activeVisit);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-20 md:pb-0">
      {/* TOP HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#1e462b] flex items-center justify-center text-white font-bold text-lg tracking-tight">
              st
            </div>
            <div>
              <h1 className="font-bold text-base leading-none text-slate-900">
                study tracker.
              </h1>
              <p className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
                SAIT • MAIN CAMPUS
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("explore")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === "explore"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Explore Campus
            </button>

            <button
              type="button"
              onClick={() => setActiveTab(activeTab === "directions" ? "explore" : "directions")}
              aria-pressed={activeTab === "directions"}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
                activeTab === "directions"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Directions</span>
            </button>

            <button
              onClick={() => router.push("/qr")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
                checkedIn
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>My Check-in QR</span>
            </button>

            <Link
              href="/settings"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-1 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </Link>

            {studentName ? (
              <Link
                href="/profile"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1e462b] text-white hover:bg-[#163520] flex items-center space-x-1.5 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>{studentName}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1e462b] text-white hover:bg-[#163520] flex items-center space-x-1.5 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Student Login</span>
              </Link>
            )}
          </nav>

          {/* Mobile Quick Profile/Login Icon */}
          <div className="flex md:hidden items-center space-x-2">
            <Link
              href="/settings"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </Link>
            <Link
              href={studentName ? "/profile" : "/login"}
              className="px-3 py-1.5 rounded-lg bg-[#1e462b] text-white text-xs font-semibold"
            >
              {studentName ? "Profile" : "Login"}
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN RESPONSIVE CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Hero Title & Filter Chips */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-6 gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              A little space to focus
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-0.5">
              Find your study spot.
            </h2>
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            {(["all", "available", "outlets", "quiet"] as FilterType[]).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                  filter === item
                    ? "bg-[#1e462b] text-white border-[#1e462b]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                {item === "all" && "All Spaces"}
                {item === "available" && "Available"}
                {item === "outlets" && "Outlets"}
                {item === "quiet" && "Quiet"}
              </button>
            ))}
          </div>
        </div>

        {/* RESPONSIVE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT / TOP COLUMN */}
          <div className="lg:col-span-7 space-y-5">
            {/* Interactive Campus Map */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
              <svg
                viewBox="0 0 320 360"
                className="w-full h-auto max-h-[480px] mx-auto"
                role="group"
                aria-label="Simplified north-up map of SAIT Main Campus"
              >
                <defs>
                  <filter id="building-shadow" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f2a17" floodOpacity="0.35" />
                  </filter>
                  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#eef5ea" />
                    <stop offset="100%" stopColor="#dfeada" />
                  </linearGradient>
                  <pattern id="grass-stripes" width="14" height="10" patternUnits="userSpaceOnUse">
                    <rect width="7" height="10" fill="#86c27a" />
                    <rect x="7" width="7" height="10" fill="#7ab86e" />
                  </pattern>
                </defs>

                <rect x="0" y="0" width="320" height="360" rx="12" fill="#eef4ed" />
                <text x="10" y="17" fontSize="6" fontWeight="700" fill="#334155">16 AVENUE NW</text>
                <text x="8" y="170" fontSize="6" fontWeight="700" fill="#334155" transform="rotate(-90 8 170)">14 STREET NW</text>
                <text x="43" y="158" fontSize="5.5" fontWeight="700" fill="#334155">14 AVENUE NW</text>
                <text x="164" y="19" fontSize="5.5" fontWeight="700" fill="#334155" transform="rotate(90 164 19)">12 STREET NW</text>

                {/* Main north-up roads, simplified from the SAIT campus directory. */}
                <g fill="none" stroke="#78828a" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 27 H308" /><path d="M24 30 V157" /><path d="M160 28 V97" />
                  <path d="M24 151 H154" /><path d="M73 44 H127" /><path d="M287 27 V157" />
                  <path d="M245 82 H286 V97 H306" /><path d="M278 106 V160 Q278 170 291 177 V219 Q291 246 266 259" />
                  <path d="M125 218 L148 242 L177 271 L213 321" />
                </g>
                <g fill="none" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.8">
                  <path d="M12 27 H308" /><path d="M24 30 V157" /><path d="M160 28 V97" />
                  <path d="M24 151 H154" /><path d="M125 218 L148 242 L177 271 L213 321" />
                </g>

                {/* Walkways are also the routing graph, so the visible paths match the generated route. */}
                <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {WALK_EDGES.map(([fromId, toId]) => {
                    const from = WALK_NODES[fromId];
                    const to = WALK_NODES[toId];
                    const d = `M${from.x} ${from.y} L${to.x} ${to.y}`;
                    return (
                      <g key={`${fromId}-${toId}`}>
                        <path d={d} stroke="#aebdb3" strokeWidth="7" />
                        <path d={d} stroke="#ffffff" strokeWidth="3" />
                      </g>
                    );
                  })}
                </g>

                {/* Context buildings around the study destinations. */}
                <g fill="#73c9c5" stroke="#ffffff" strokeWidth="1.5">
                  <path d="M67 42 H129 V96 H126 V111 H105 V99 H67 Z"><title>Thomas Riley Building</title></path>
                  <path d="M39 112 H76 V140 H44 L39 134 Z"><title>Clayton Carroll Automotive Centre</title></path>
                  <path d="M169 179 H211 V214 H169 Z"><title>Heritage Hall</title></path>
                  <path d="M246 36 H286 V73 H267 V82 H246 Z"><title>E.H. Crandell Building</title></path>
                  <path d="M29 60 H47 V84 H29 Z"><title>Green Building Technologies Centre</title></path>
                </g>
                <g fill="#f1d84a" stroke="#ffffff" strokeWidth="1.5">
                  <path d="M224 76 H242 V99 H224 Z"><title>Begin Tower Residence</title></path>
                  <path d="M261 101 H281 V138 H261 Z"><title>East Hall Residence</title></path>
                </g>
                <g fontSize="5.5" fontWeight="700" fill="#287a79" pointerEvents="none">
                  <text x="83" y="72">T</text><text x="50" y="129">B</text><text x="185" y="200">A</text>
                  <text x="261" y="58">G</text><text x="231" y="90">H</text><text x="268" y="123">D</text><text x="34" y="75">L</text>
                </g>

                {/* The CTrain station is on the south-west side of campus. */}
                <path d="M91 195 L126 229 L166 268 L211 326" fill="none" stroke="#1884b7" strokeWidth="5" strokeLinecap="round" />
                <text x="146" y="250" fontSize="5.5" fontWeight="700" fill="#ffffff" transform="rotate(43 146 250)">CTrain</text>
                <text x="295" y="17" fontSize="7" fontWeight="800" fill="#334155">N</text>
                <path d="M298 21 L298 32 M295 25 L298 21 L301 25" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />

                {activeTab === "directions" && (
                  <>
                    <path d={activeRoute.path} fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={activeRoute.path} fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray="5 3" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}

                {/* Interactive Study Buildings */}
                {SPOTS.map((spot) => {
                  const isSelected = spot.id === selectedId;
                  const { x, y, w, h } = spot.coords;
                  const isFull = spot.status === "full";
                  return (
                    <g
                      key={spot.id}
                      onClick={() => setSelectedId(spot.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(spot.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${spot.name}, ${isFull ? "full" : `${spot.availableSeats} seats available`}`}
                      className="cursor-pointer outline-none transition-opacity hover:opacity-90"
                    >
                      {isSelected && (
                        <rect
                          x={x - 4}
                          y={y - 4}
                          width={w + 8}
                          height={h + 8}
                          rx="10"
                          fill="none"
                          stroke="#4ade80"
                          strokeWidth="2"
                          className="animate-pulse"
                        />
                      )}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx="6"
                        fill={isSelected ? "#1e462b" : "#2d5a3c"}
                        filter="url(#building-shadow)"
                      />
                      <text
                        x={x + w / 2}
                        y={y + h / 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#ffffff"
                        fontSize="13"
                        fontWeight="700"
                        className="pointer-events-none"
                      >
                        {spot.code}
                      </text>
                      <circle cx={x + w} cy={y} r="8" fill={isFull ? "#e11d48" : "#059669"} stroke="#ffffff" strokeWidth="2" />
                      <text
                        x={x + w}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#ffffff"
                        fontSize="8"
                        fontWeight="700"
                        className="pointer-events-none"
                      >
                        {spot.availableSeats}
                      </text>
                      <text
                        x={x + w / 2}
                        y={y + h + 10}
                        textAnchor="middle"
                        fontSize="7"
                        fontWeight="600"
                        fill="#1e293b"
                        stroke="#ffffff"
                        strokeWidth="2.5"
                        paintOrder="stroke"
                        className="pointer-events-none"
                      >
                        {spot.label}
                      </text>
                    </g>
                  );
                })}

                {activeTab === "directions" && (
                  <g pointerEvents="none">
                    <circle cx={WALK_NODES[originId].x} cy={WALK_NODES[originId].y} r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                    <circle cx={activeRoute.end.x} cy={activeRoute.end.y} r="5" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
                    <title>Illustrative route from {ORIGINS.find((origin) => origin.id === originId)?.label} to {activeSpot.label}</title>
                  </g>
                )}

                {TRANSIT_STOPS.map((stop) => (
                  <TransitMarker key={stop.id} stop={stop} />
                ))}
              </svg>
            </div>

            {activeTab === "directions" && (
              <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm" aria-labelledby="directions-title">
                <label className="mb-4 grid max-w-sm gap-1 text-sm font-semibold text-slate-700">
                  Starting point
                  <select
                    value={originId}
                    onChange={(event) => setOriginId(event.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                  >
                    {ORIGINS.map((origin) => (
                      <option key={origin.id} value={origin.id}>{origin.label}</option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">Demo walking route</p>
                    <h3 id="directions-title" className="mt-1 text-lg font-bold text-slate-900">
                      {ORIGINS.find((origin) => origin.id === originId)?.label} to {activeSpot.label}
                    </h3>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">About {activeRoute.minutes} min</span>
                </div>
                <ol className="mt-4 space-y-3">
                  {activeRoute.steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm text-slate-700">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-xs text-slate-500">Illustrative route only. This demo map does not use live GPS or indoor positioning.</p>
              </section>
            )}

            {/* Active Spot Detail Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {activeSpot.building}
                </span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    activeSpot.status === "full"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {activeSpot.status === "full" ? "FULL" : `${activeSpot.availableSeats} available`}
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mt-1">{activeSpot.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeSpot.availableSeats} of {activeSpot.totalSeats} seats free • simulated
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                {activeSpot.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full border border-slate-200 text-xs font-medium text-slate-600 bg-slate-50"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Actions for the selected study spot */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                <button
                  onClick={() => router.push(`/seatpage?spot=${activeSpot.id}`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1e462b] hover:bg-[#163520] text-white text-xs font-semibold flex items-center justify-center space-x-2 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>View Seats</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("directions")}
                  className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100 text-xs font-semibold flex items-center justify-center space-x-2 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Directions</span>
                </button>

                <button
                  onClick={() => router.push("/qr")}
                  className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-2 transition ${
                    checkedIn
                      ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  {checkedIn ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <QrCode className="w-3.5 h-3.5" />
                  )}
                  <span>My Check-in QR</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT / BOTTOM COLUMN */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900">On the map</h3>
              <span className="text-xs font-medium text-slate-500">{filteredSpots.length} spaces</span>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredSpots.map((spot) => {
                const isSelected = spot.id === selectedId;
                return (
                  <button
                    key={spot.id}
                    onClick={() => setSelectedId(spot.id)}
                    className={`w-full py-3.5 px-2 flex items-center justify-between text-left transition rounded-xl ${
                      isSelected ? "bg-emerald-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isSelected ? "bg-[#1e462b] text-white" : "bg-emerald-100/80 text-emerald-900"
                        }`}
                      >
                        {spot.code}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{spot.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{spot.shortDesc}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        spot.status === "full"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {spot.status === "full" ? "FULL" : `${spot.availableSeats} available`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* MOBILE BOTTOM TAB BAR */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 h-16 px-6 flex items-center justify-around z-40">
        <button
          onClick={() => setActiveTab("explore")}
          className="flex flex-col items-center space-y-1"
        >
          <div className={`w-10 h-1.5 rounded-full ${activeTab === "explore" ? "bg-emerald-300" : "bg-slate-200"}`} />
          <span className={`text-[11px] font-semibold ${activeTab === "explore" ? "text-slate-900" : "text-slate-400"}`}>
            Explore
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "directions" ? "explore" : "directions")}
          aria-pressed={activeTab === "directions"}
          className="flex flex-col items-center space-y-1"
        >
          <div className={`w-10 h-1.5 rounded-full ${activeTab === "directions" ? "bg-blue-400" : "bg-slate-200"}`} />
          <span className={`text-[11px] font-semibold ${activeTab === "directions" ? "text-blue-800" : "text-slate-400"}`}>
            Directions
          </span>
        </button>

        <button
          onClick={() => router.push("/qr")}
          className="flex flex-col items-center space-y-1"
        >
          <div className={`w-10 h-1.5 rounded-full ${checkedIn ? "bg-emerald-500" : "bg-slate-200"}`} />
          <span className={`text-[11px] font-semibold ${checkedIn ? "text-emerald-700" : "text-slate-400"}`}>
            My QR
          </span>
        </button>

        <button
          onClick={() => router.push(studentName ? "/profile" : "/login")}
          className="flex flex-col items-center space-y-1"
        >
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
          <span className="text-[11px] font-semibold text-slate-400">
            {studentName ? "Profile" : "Login"}
          </span>
        </button>
      </nav>
    </div>
  );
}
