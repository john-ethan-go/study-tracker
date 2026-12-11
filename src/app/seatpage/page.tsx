"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  QrCode,
  Plug,
  VolumeX,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Compass,
} from "lucide-react";

type WingName =
  | "Irene Lewis Atrium (MB Main)"
  | "MC Wing (Main Floor)"
  | "Reg Erhardt Library (Main Level)";

interface Seat {
  id: number;
  label: string;
  wing: WingName;
  occupied: boolean;
  hasOutlet: boolean;
  isQuiet: boolean;
  seatType: string;
}

const SEATS: Seat[] = [
  // Irene Lewis Atrium — MB Wing Main Floor
  { id: 1, label: "MB-101", wing: "Irene Lewis Atrium (MB Main)", occupied: false, hasOutlet: true, isQuiet: false, seatType: "Atrium High-Top Table" },
  { id: 2, label: "MB-102", wing: "Irene Lewis Atrium (MB Main)", occupied: true, hasOutlet: true, isQuiet: false, seatType: "Atrium High-Top Table" },
  { id: 3, label: "MB-103", wing: "Irene Lewis Atrium (MB Main)", occupied: false, hasOutlet: false, isQuiet: false, seatType: "Atrium Booth Seat" },
  { id: 4, label: "MB-104", wing: "Irene Lewis Atrium (MB Main)", occupied: false, hasOutlet: false, isQuiet: false, seatType: "Atrium Booth Seat" },

  // MC Wing — Main Floor Hallway & Alcoves
  { id: 5, label: "MC-105", wing: "MC Wing (Main Floor)", occupied: true, hasOutlet: true, isQuiet: true, seatType: "Corridor Study Alcove" },
  { id: 6, label: "MC-106", wing: "MC Wing (Main Floor)", occupied: false, hasOutlet: true, isQuiet: true, seatType: "Corridor Study Alcove" },
  { id: 7, label: "MC-107", wing: "MC Wing (Main Floor)", occupied: false, hasOutlet: true, isQuiet: false, seatType: "Main Hallway Bench Desk" },
  { id: 8, label: "MC-108", wing: "MC Wing (Main Floor)", occupied: false, hasOutlet: false, isQuiet: false, seatType: "Main Hallway Bench Desk" },

  // Reg Erhardt Library — Main Level (MC1 / Study Booths & Tables)
  { id: 9, label: "LIB-M1", wing: "Reg Erhardt Library (Main Level)", occupied: false, hasOutlet: true, isQuiet: true, seatType: "Library Study Booth" },
  { id: 10, label: "LIB-M2", wing: "Reg Erhardt Library (Main Level)", occupied: true, hasOutlet: true, isQuiet: true, seatType: "Library Study Booth" },
  { id: 11, label: "LIB-M3", wing: "Reg Erhardt Library (Main Level)", occupied: false, hasOutlet: true, isQuiet: false, seatType: "Collaborative Work Table" },
  { id: 12, label: "LIB-M4", wing: "Reg Erhardt Library (Main Level)", occupied: false, hasOutlet: true, isQuiet: false, seatType: "Collaborative Work Table" },
];

const WINGS: { name: WingName; subtitle: string; badge: string }[] = [
  {
    name: "Irene Lewis Atrium (MB Main)",
    subtitle: "Main Floor Commons • Near Food Court & Entrance",
    badge: "Atrium & Outlets",
  },
  {
    name: "MC Wing (Main Floor)",
    subtitle: "Main Corridor • Study Alcoves & Bench Desks",
    badge: "Quick Drop-In",
  },
  {
    name: "Reg Erhardt Library (Main Level)",
    subtitle: "Library Entrance • Study Booths & Group Tables",
    badge: "Quiet & Group",
  },
];

export default function SeatPage() {
  const router = useRouter();
  const [selectedSeatId, setSelectedSeatId] = useState<number | null>(null);
  const [activeWing, setActiveWing] = useState<"ALL" | WingName>("ALL");

  const selectedSeat = SEATS.find((s) => s.id === selectedSeatId) || null;
  const availableSeats = SEATS.filter((seat) => !seat.occupied).length;
  const occupiedSeats = SEATS.filter((seat) => seat.occupied).length;

  const handleBookSeat = () => {
    if (selectedSeat) {
      router.push(`/scan?seat=${selectedSeat.label}`);
    } else {
      router.push("/scan");
    }
  };

  const renderSeatButton = (seat: Seat) => {
    const isSelected = selectedSeatId === seat.id;

    return (
      <button
        key={seat.id}
        type="button"
        disabled={seat.occupied}
        onClick={() => setSelectedSeatId(seat.id)}
        className={`relative rounded-xl border p-3 text-left transition-all ${
          seat.occupied
            ? "bg-rose-50/80 border-rose-200/80 text-rose-400 cursor-not-allowed"
            : isSelected
            ? "bg-[#1e462b] border-[#1e462b] text-white shadow-md scale-[1.03] cursor-pointer"
            : "bg-white border-emerald-200/90 text-slate-800 hover:border-emerald-600 hover:shadow-sm cursor-pointer"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-tight">{seat.label}</span>
          <div className="flex items-center gap-1">
            {seat.hasOutlet && (
              <Plug
                className={`w-3 h-3 ${
                  isSelected
                    ? "text-emerald-200"
                    : seat.occupied
                    ? "text-rose-300"
                    : "text-amber-600"
                }`}
              />
            )}
            {seat.isQuiet && (
              <VolumeX
                className={`w-3 h-3 ${
                  isSelected
                    ? "text-emerald-200"
                    : seat.occupied
                    ? "text-rose-300"
                    : "text-sky-600"
                }`}
              />
            )}
          </div>
        </div>

        <p
          className={`text-[10px] font-semibold mt-1 ${
            seat.occupied
              ? "text-rose-500"
              : isSelected
              ? "text-emerald-200"
              : "text-emerald-700"
          }`}
        >
          {seat.occupied ? "Occupied" : "Available"}
        </p>
      </button>
    );
  };

  const renderWingSection = (wingInfo: {
    name: WingName;
    subtitle: string;
    badge: string;
  }) => {
    const wingSeats = SEATS.filter((s) => s.wing === wingInfo.name);
    const openCount = wingSeats.filter((s) => !s.occupied).length;

    return (
      <div
        key={wingInfo.name}
        className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900">
                  {wingInfo.name}
                </h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                  {openCount}/{wingSeats.length} open
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {wingInfo.subtitle}
              </p>
            </div>

            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full shrink-0">
              {wingInfo.badge}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-3">
            {wingSeats.map(renderSeatButton)}
          </div>
        </div>
      </div>
    );
  };

  const visibleWings =
    activeWing === "ALL" ? WINGS : WINGS.filter((w) => w.name === activeWing);

  return (
    <main className="min-h-screen bg-[#f5f8f3] p-5 md:p-10">
      <div className="mx-auto max-w-5xl">
        {/* Back link */}
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e462b] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Campus Map</span>
          </Link>
        </div>

        {/* Page heading */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
              SAIT Building M • Main Floor
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Stan Grad Centre
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Select an open main-floor seat in the Irene Lewis Atrium, MC Wing, or Reg Erhardt Library.
            </p>
          </div>

          {/* Availability Pills */}
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-emerald-100/90 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
              {availableSeats} Available
            </span>
            <span className="rounded-full bg-rose-100/80 border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-800">
              {occupiedSeats} Occupied
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-8 shadow-sm">
          {/* Wing Filter Tabs + Legend */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => {
                  setActiveWing("ALL");
                  setSelectedSeatId(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeWing === "ALL"
                    ? "bg-[#1e462b] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                All Main Floor Wings
              </button>
              {WINGS.map((w) => (
                <button
                  key={w.name}
                  type="button"
                  onClick={() => {
                    setActiveWing(w.name);
                    setSelectedSeatId(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    activeWing === w.name
                      ? "bg-[#1e462b] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-500 shrink-0">
              <span className="inline-flex items-center gap-1">
                <Plug className="w-3 h-3 text-amber-600" /> Outlet
              </span>
              <span className="inline-flex items-center gap-1">
                <VolumeX className="w-3 h-3 text-sky-600" /> Quiet
              </span>
            </div>
          </div>

          {/* Wing Layout OR Selected Seat Detail View */}
          <div className="mt-6">
            {selectedSeat === null ? (
              <div className="rounded-2xl bg-[#f7faf6] border border-emerald-900/10 p-4 sm:p-6">
                {activeWing === "ALL" ? (
                  <div className="space-y-4">
                    {/* Top Row: Irene Lewis Atrium & MC Wing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {renderWingSection(WINGS[0])}
                      {renderWingSection(WINGS[1])}
                    </div>

                    {/* Main Concourse Divider */}
                    <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dashed border-emerald-800/25 bg-emerald-50/50 text-center">
                      <Compass className="w-4 h-4 text-[#1e462b] shrink-0" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
                        Main Floor Concourse • Entrance to Reg Erhardt Library
                      </span>
                    </div>

                    {/* Bottom Row: Reg Erhardt Library Main Level */}
                    <div className="max-w-xl mx-auto">
                      {renderWingSection(WINGS[2])}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-xl mx-auto">
                    {visibleWings.map(renderWingSection)}
                  </div>
                )}
              </div>
            ) : (
              /* Split Screen Seat Detail View */
              <div className="grid grid-cols-1 gap-6 rounded-2xl bg-[#f7faf6] border border-emerald-900/10 p-5 sm:p-6 md:grid-cols-2">
                {/* Left: Seat Preview */}
                <div>
                  <button
                    onClick={() => setSelectedSeatId(null)}
                    className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e462b] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to main floor map</span>
                  </button>

                  <div className="flex items-center gap-2.5 mb-3 flex-wrap">
                    <span className="px-3 py-1 rounded-lg bg-[#1e462b] text-white font-bold text-sm">
                      Seat {selectedSeat.label}
                    </span>
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-full">
                      {selectedSeat.wing}
                    </span>
                  </div>

                  <div className="flex h-60 w-full items-center justify-center rounded-xl border border-dashed border-emerald-900/20 bg-white px-6 text-center text-sm text-slate-500">
                    Seat photo preview placeholder
                  </div>
                </div>

                {/* Right: Seat Amenities */}
                <div className="flex flex-col justify-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {selectedSeat.wing} • Seat Details
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {selectedSeat.seatType}
                  </h3>

                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl bg-white border border-slate-200/70 p-3.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Power Outlet</span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          selectedSeat.hasOutlet ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {selectedSeat.hasOutlet ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Available
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> None
                          </>
                        )}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200/70 p-3.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Noise Level</span>
                      <span className="text-xs font-semibold text-slate-800">
                        {selectedSeat.isQuiet ? "Quiet Focus Zone" : "Conversational"}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200/70 p-3.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Wing / Area</span>
                      <span className="text-xs font-semibold text-slate-800">
                        {selectedSeat.wing}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action Bar -> Book Seat / QR Scan */}
          <div className="mt-6 rounded-2xl bg-[#edf5e8] border border-emerald-900/10 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                {selectedSeat
                  ? `Seat ${selectedSeat.label} (${selectedSeat.wing}) selected`
                  : "Ready to claim a main-floor study spot?"}
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                {selectedSeat
                  ? `Scan the location QR code to continue. You’ll sign in before check-in is recorded.`
                  : "Select an open seat, then scan the QR code at that location."}
              </p>
            </div>

            <button
              onClick={handleBookSeat}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1e462b] hover:bg-[#163520] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shrink-0 shadow-sm"
            >
              <QrCode className="w-4 h-4" />
              <span>
                {selectedSeat ? `Continue to QR Scan` : "Scan Location QR"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}