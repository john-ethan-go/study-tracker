"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Navigation,
  QrCode,
  CheckCircle2,
  Settings,
  LogIn,
} from "lucide-react";
import { SPOTS } from "./spotsData";
import { useAuth } from "./authentication/AuthContext";
import Image from "next/image";

type FilterType = "all" | "available" | "outlets" | "quiet";

interface TransitStop {
  id: string;
  type: "bus" | "train";
  name: string;
  x: number;
  y: number;
}

const TRANSIT_STOPS: TransitStop[] = [
  { id: "train-sait", type: "train", name: "SAIT CTrain station", x: 168, y: 12 },
  { id: "bus-west", type: "bus", name: "Bus stop (west)", x: 30, y: 108 },
  { id: "bus-south", type: "bus", name: "Bus stop (south)", x: 124, y: 150 },
  { id: "bus-north-east", type: "bus", name: "Bus stop (north-east)", x: 207, y: 75 },
  { id: "bus-east", type: "bus", name: "Bus stop (east)", x: 250, y: 108 },
];

function TransitMarker({ stop }: { stop: TransitStop }) {
  const { x, y } = stop;
  const color = stop.type === "train" ? "#dc2626" : "#2563eb";
  return (
    <g>
      <title>{stop.name}</title>
      <circle cx={x} cy={y} r="7" fill={color} stroke="#ffffff" strokeWidth="2" />
      <rect x={x - 3.5} y={y - 3.5} width="7" height="7" rx="1.5" fill="#ffffff" />
      <rect x={x - 2.5} y={y - 2.5} width="5" height="2.5" rx="0.5" fill={color} />
      <circle cx={x - 1.8} cy={y + 2} r="0.8" fill={color} />
      <circle cx={x + 1.8} cy={y + 2} r="0.8" fill={color} />
    </g>
  );
}

const TREES: [number, number][] = [
  [20, 30], [32, 44], [22, 72], [40, 92], [20, 130], [30, 152], [18, 178],
  [225, 24], [270, 30], [288, 60], [282, 92], [292, 130], [300, 160],
  [288, 196], [300, 216], [232, 222],
];

export default function ResponsiveStudyTracker() {
  const router = useRouter();
  const { user } = useAuth();

  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedId, setSelectedId] = useState<string>("stan-grad");
  const [activeTab, setActiveTab] = useState<"explore" | "directions" | "checkin">("explore");
  const [activeVisit, setActiveVisit] = useState<{ table: string; endsAt: number } | null>(null);

  useEffect(() => {
    function syncVisit() {
      const savedVisit = localStorage.getItem("study-tracker-camera-demo");
      if (savedVisit) {
        const parsed = JSON.parse(savedVisit);
        setActiveVisit(parsed.endsAt > Date.now() ? parsed : null);
      } else {
        setActiveVisit(null);
      }
    }

    syncVisit();
    window.addEventListener("storage", syncVisit);
    window.addEventListener("focus", syncVisit);
    return () => {
      window.removeEventListener("storage", syncVisit);
      window.removeEventListener("focus", syncVisit);
    };
  }, []);

  const userInitials = useMemo(() => {
    if (!user?.name) return "ST";
    return user.name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [user]);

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

  const checkedIn = Boolean(activeVisit);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-20 md:pb-0">
      {/* TOP HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <Image
              src="/study-tracker-logo.png"
              alt="Study Tracker Logo"
              width={65}
              height={44}
              className="object-contain"
            />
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
              onClick={() => router.push("/scan")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
                checkedIn
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>
                {checkedIn
                  ? `Checked In (${activeVisit?.table})`
                  : "QR Check-in"}
              </span>
            </button>

            <Link
              href="/settings"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-1 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </Link>

            {user ? (
              <Link
                href="/profile"
                className="pl-1.5 pr-3.5 py-1 rounded-lg text-xs font-semibold bg-[#1e462b] text-white hover:bg-[#163520] flex items-center space-x-2 transition"
              >
                <span className="w-6 h-6 rounded-full bg-[#d8efbe] text-green-900 flex items-center justify-center text-[11px] font-bold">
                  {userInitials}
                </span>
                <span>{user.name}</span>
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
            {user ? (
              <Link
                href="/profile"
                className="w-8 h-8 rounded-full bg-[#d8efbe] border border-emerald-700/20 text-green-900 flex items-center justify-center text-xs font-bold"
                aria-label="My Profile"
              >
                {userInitials}
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-[#1e462b] text-white text-xs font-semibold"
              >
                Login
              </Link>
            )}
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
            {(["all", "available", "outlets", "quiet"] as FilterType[]).map(
              (item) => (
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
              ),
            )}
          </div>
        </div>

        {/* RESPONSIVE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT / TOP COLUMN */}
          <div className="lg:col-span-7 space-y-5">
            {/* Interactive Campus Map */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
              <svg
                viewBox="0 0 320 230"
                className="w-full h-auto max-h-[340px] mx-auto"
                role="group"
                aria-label="Stylized map of SAIT main campus"
              >
                <defs>
                  <filter
                    id="building-shadow"
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="150%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="2"
                      stdDeviation="2"
                      floodColor="#0f2a17"
                      floodOpacity="0.35"
                    />
                  </filter>
                  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#eef5ea" />
                    <stop offset="100%" stopColor="#dfeada" />
                  </linearGradient>
                  <pattern
                    id="grass-stripes"
                    width="14"
                    height="10"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="7" height="10" fill="#86c27a" />
                    <rect x="7" width="7" height="10" fill="#7ab86e" />
                  </pattern>
                </defs>

                <rect
                  x="0"
                  y="0"
                  width="320"
                  height="230"
                  rx="12"
                  fill="url(#ground)"
                />

                {/* Athletic field */}
                <g>
                  <title>Athletic field</title>
                  <rect
                    x="18"
                    y="184"
                    width="96"
                    height="42"
                    rx="16"
                    fill="#d9825f"
                  />
                  <rect
                    x="24"
                    y="189"
                    width="84"
                    height="32"
                    rx="11"
                    fill="url(#grass-stripes)"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                  <g fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.8">
                    <path d="M66,189 L66,221" />
                    <circle cx="66" cy="205" r="6" />
                    <rect x="24" y="199" width="8" height="12" />
                    <rect x="100" y="199" width="8" height="12" />
                  </g>
                </g>

                {/* Central quad */}
                <rect
                  x="134"
                  y="22"
                  width="66"
                  height="76"
                  rx="8"
                  fill="#d3e8cc"
                />
                <path
                  d="M134,22 L200,98 M200,22 L134,98"
                  stroke="#f1f5f0"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.9"
                />

                {/* Roads */}
                <path
                  d="M0,108 L320,108 M124,0 L124,230 M207,0 L207,230"
                  stroke="#b6c2cf"
                  strokeWidth="12"
                />
                <path
                  d="M0,108 L320,108 M124,0 L124,230 M207,0 L207,230"
                  stroke="#f1f5f9"
                  strokeWidth="10"
                />
                <path
                  d="M0,108 L320,108 M124,0 L124,230 M207,0 L207,230"
                  stroke="#ffffff"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* CTrain line */}
                <path d="M0,12 L320,12" stroke="#94a3b8" strokeWidth="2" />
                <path
                  d="M0,12 L320,12"
                  stroke="#64748b"
                  strokeWidth="5"
                  strokeDasharray="1.5 3"
                />
                <rect
                  x="150"
                  y="6.5"
                  width="36"
                  height="11"
                  rx="2"
                  fill="#e2e8f0"
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
                <text
                  x="193"
                  y="15"
                  fontSize="6.5"
                  fontWeight="600"
                  fill="#991b1b"
                  stroke="#ffffff"
                  strokeWidth="2"
                  paintOrder="stroke"
                >
                  SAIT Stn
                </text>

                {/* Trees */}
                {TREES.map(([x, y]) => (
                  <circle
                    key={`${x}-${y}`}
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#a7d3a0"
                    stroke="#8cc084"
                    strokeWidth="1"
                  />
                ))}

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
                      <circle
                        cx={x + w}
                        cy={y}
                        r="8"
                        fill={isFull ? "#e11d48" : "#059669"}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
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

                {TRANSIT_STOPS.map((stop) => (
                  <TransitMarker key={stop.id} stop={stop} />
                ))}
              </svg>
            </div>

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
                  {activeSpot.status === "full"
                    ? "FULL"
                    : `${activeSpot.availableSeats} available`}
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {activeSpot.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeSpot.availableSeats} of {activeSpot.totalSeats} seats
                free • simulated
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

              {/* Action Buttons Connected to /seatpage and /scan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                <button
                  onClick={() => router.push(`/seatpage?spot=${activeSpot.id}`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1e462b] hover:bg-[#163520] text-white text-xs font-semibold flex items-center justify-center space-x-2 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>View Seats</span>
                </button>

                <button
                  onClick={() => router.push("/scan")}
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
                  <span>
                    {checkedIn
                      ? `Checked In (${activeVisit?.table})`
                      : "QR Check-in"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT / BOTTOM COLUMN */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900">On the map</h3>
              <span className="text-xs font-medium text-slate-500">
                {filteredSpots.length} spaces
              </span>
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
                          isSelected
                            ? "bg-[#1e462b] text-white"
                            : "bg-emerald-100/80 text-emerald-900"
                        }`}
                      >
                        {spot.code}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {spot.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {spot.shortDesc}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        spot.status === "full"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {spot.status === "full"
                        ? "FULL"
                        : `${spot.availableSeats} available`}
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
          <div
            className={`w-10 h-1.5 rounded-full ${activeTab === "explore" ? "bg-emerald-300" : "bg-slate-200"}`}
          />
          <span
            className={`text-[11px] font-semibold ${activeTab === "explore" ? "text-slate-900" : "text-slate-400"}`}
          >
            Explore
          </span>
        </button>

        <button
          onClick={() => router.push("/scan")}
          className="flex flex-col items-center space-y-1"
        >
          <div
            className={`w-10 h-1.5 rounded-full ${checkedIn ? "bg-emerald-500" : "bg-slate-200"}`}
          />
          <span
            className={`text-[11px] font-semibold ${checkedIn ? "text-emerald-700" : "text-slate-400"}`}
          >
            {checkedIn ? "Checked In" : "QR Scan"}
          </span>
        </button>

        <button
          onClick={() => router.push(user ? "/profile" : "/login")}
          className="flex flex-col items-center space-y-1"
        >
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
          <span className="text-[11px] font-semibold text-slate-400">
            {user ? "Profile" : "Login"}
          </span>
        </button>
      </nav>
    </div>
  );
}