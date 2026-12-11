"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../authentication/AuthContext";
import { SPOTS } from "../spotsData";
import { Plug, VolumeX, Compass } from "lucide-react";

type Booking = {
  id: string;
  spotId: string;
  seatId: number;
  studentId: string;
  studentName: string;
  createdAt: number;
  expiresAt: number;
};

const BOOKINGS_KEY = "study-tracker-demo-bookings";
const OCCUPIED_SEATS = new Set([2, 5, 9]);

type SeatInfo = {
  id: number;
  label: string;
  wing: string;
  subtitle: string;
  hasOutlet: boolean;
  isQuiet: boolean;
  seatType: string;
};

const SEAT_INFO: SeatInfo[] = [
  { id: 1, label: "MB-101", wing: "Irene Lewis Atrium", subtitle: "Main Floor Commons · Near Food Court & Entrance", hasOutlet: true, isQuiet: false, seatType: "Atrium High-Top Table" },
  { id: 2, label: "MB-102", wing: "Irene Lewis Atrium", subtitle: "Main Floor Commons · Near Food Court & Entrance", hasOutlet: true, isQuiet: false, seatType: "Atrium High-Top Table" },
  { id: 3, label: "MB-103", wing: "Irene Lewis Atrium", subtitle: "Main Floor Commons · Near Food Court & Entrance", hasOutlet: false, isQuiet: false, seatType: "Atrium Booth Seat" },
  { id: 4, label: "MB-104", wing: "Irene Lewis Atrium", subtitle: "Main Floor Commons · Near Food Court & Entrance", hasOutlet: false, isQuiet: false, seatType: "Atrium Booth Seat" },
  { id: 5, label: "MC-105", wing: "MC Wing", subtitle: "Main Corridor · Study Alcoves & Bench Desks", hasOutlet: true, isQuiet: true, seatType: "Corridor Study Alcove" },
  { id: 6, label: "MC-106", wing: "MC Wing", subtitle: "Main Corridor · Study Alcoves & Bench Desks", hasOutlet: true, isQuiet: true, seatType: "Corridor Study Alcove" },
  { id: 7, label: "MC-107", wing: "MC Wing", subtitle: "Main Corridor · Study Alcoves & Bench Desks", hasOutlet: true, isQuiet: false, seatType: "Main Hallway Bench Desk" },
  { id: 8, label: "MC-108", wing: "MC Wing", subtitle: "Main Corridor · Study Alcoves & Bench Desks", hasOutlet: false, isQuiet: false, seatType: "Main Hallway Bench Desk" },
  { id: 9, label: "LIB-M1", wing: "Reg Erhardt Library", subtitle: "Library Entrance · Study Booths & Group Tables", hasOutlet: true, isQuiet: true, seatType: "Library Study Booth" },
  { id: 10, label: "LIB-M2", wing: "Reg Erhardt Library", subtitle: "Library Entrance · Study Booths & Group Tables", hasOutlet: true, isQuiet: true, seatType: "Library Study Booth" },
  { id: 11, label: "LIB-M3", wing: "Reg Erhardt Library", subtitle: "Library Entrance · Study Booths & Group Tables", hasOutlet: true, isQuiet: false, seatType: "Collaborative Work Table" },
  { id: 12, label: "LIB-M4", wing: "Reg Erhardt Library", subtitle: "Library Entrance · Study Booths & Group Tables", hasOutlet: true, isQuiet: false, seatType: "Collaborative Work Table" },
];

const WINGS = ["Irene Lewis Atrium", "MC Wing", "Reg Erhardt Library"];
const seatLabel = (seatId: number) => SEAT_INFO.find((seat) => seat.id === seatId)?.label ?? `Seat ${seatId}`;

function readBookings(): Booking[] {
  try {
    const saved = localStorage.getItem(BOOKINGS_KEY);
    return saved ? (JSON.parse(saved) as Booking[]) : [];
  } catch {
    return [];
  }
}

export default function SeatPage() {
  const { user, isLoading } = useAuth();
  const [spotId, setSpotId] = useState(SPOTS[0].id);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [durationHours, setDurationHours] = useState(2);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const requestedSpot = new URLSearchParams(window.location.search).get("spot");
    if (requestedSpot && SPOTS.some((spot) => spot.id === requestedSpot)) {
      setSpotId(requestedSpot);
    }

    const syncBookings = () => {
      const currentTime = Date.now();
      const current = readBookings().filter((booking) => booking.expiresAt > currentTime);
      setBookings(current);
      setNow(currentTime);
      setLoaded(true);
    };

    syncBookings();
    window.addEventListener("storage", syncBookings);
    return () => window.removeEventListener("storage", syncBookings);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }, [bookings, loaded]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const spot = useMemo(
    () => SPOTS.find((candidate) => candidate.id === spotId) ?? SPOTS[0],
    [spotId],
  );
  const activeBookings = loaded ? bookings.filter((booking) => booking.expiresAt > now) : [];
  const myBooking = activeBookings.find((booking) => booking.studentId === user?.studentId);
  const reservedSeatIds = new Set(
    activeBookings
      .filter((booking) => booking.spotId === spot.id && booking.studentId !== user?.studentId)
      .map((booking) => booking.seatId),
  );
  const availableCount = Array.from({ length: 12 }, (_, index) => index + 1).filter(
    (seatId) => !OCCUPIED_SEATS.has(seatId) && !activeBookings.some(
      (booking) => booking.spotId === spot.id && booking.seatId === seatId,
    ),
  ).length;

  function reserveSeat() {
    if (!user || selectedSeat === null || myBooking) return;

    const unavailable = OCCUPIED_SEATS.has(selectedSeat) || activeBookings.some(
      (booking) => booking.spotId === spot.id && booking.seatId === selectedSeat,
    );
    if (unavailable) {
      setNotice("That seat is no longer available. Choose another seat.");
      return;
    }

    const createdAt = Date.now();
    const booking: Booking = {
      id: `${user.studentId}-${createdAt}`,
      spotId: spot.id,
      seatId: selectedSeat,
      studentId: user.studentId,
      studentName: user.name,
      createdAt,
      expiresAt: createdAt + durationHours * 60 * 60 * 1000,
    };

    setBookings((current) => [...current, booking]);
    setNow(createdAt);
    setNotice(`${seatLabel(selectedSeat)} is reserved for you until ${new Date(booking.expiresAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`);
  }

  function cancelBooking() {
    if (!myBooking) return;
    setBookings((current) => current.filter((booking) => booking.id !== myBooking.id));
    setSelectedSeat(null);
    setNotice("Your demo reservation has been cancelled.");
  }

  return (
    <main className="min-h-screen bg-[#f5f8f3] p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-6 inline-block text-sm font-semibold text-green-800 hover:underline">
          ← Explore campus map
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">SAIT Study Spaces</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">Find your study spot</h1>
          <p className="mt-2 text-gray-500">Choose an available seat and reserve it for a study session.</p>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-500">Currently viewing</p>
              <h2 className="text-xl font-bold text-gray-900">{spot.label}</h2>
              <p className="text-sm text-gray-500">{spot.building} · {spot.name}</p>
            </div>
            <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
              {availableCount} seats available
            </span>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Demo reservations are saved in this browser only. They do not sync to Supabase or other devices.
          </div>

          {myBooking && (
            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-blue-900">You have a reservation</p>
                <p className="text-sm text-blue-800">
                  {SPOTS.find((candidate) => candidate.id === myBooking.spotId)?.label} · {seatLabel(myBooking.seatId)} · until {new Date(myBooking.expiresAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </p>
              </div>
              <button type="button" onClick={cancelBooking} className="rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100">
                Cancel reservation
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-5 text-sm text-gray-600" aria-label="Seat availability legend">
            <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-md bg-green-500" />Available</span>
            <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-md bg-red-500" />Occupied</span>
            <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-md bg-amber-400" />Reserved</span>
            <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-md bg-blue-500" />Your reservation</span>
          </div>

          <div className="mt-4 rounded-2xl bg-gray-50 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Select a seat</h2>
                <p className="mt-1 text-xs text-gray-500">{spot.id === "stan-grad" ? "Illustrative main-floor zones with demo seat availability." : "Demo seat availability. Detailed floor zones are shown for Stan Grad Centre only."}</p>
              </div>
              <div className="flex gap-3 text-xs text-gray-600">
                <span className="inline-flex items-center gap-1"><Plug className="h-3.5 w-3.5 text-amber-600" /> Outlet</span>
                <span className="inline-flex items-center gap-1"><VolumeX className="h-3.5 w-3.5 text-sky-600" /> Quiet</span>
              </div>
            </div>
            <div className="space-y-4">
              {spot.id === "stan-grad" ? (
                WINGS.map((wing) => {
                  const wingSeats = SEAT_INFO.filter((seat) => seat.wing === wing);
                  return (
                    <section key={wing} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="mb-3 flex items-start gap-2">
                        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-green-800" />
                        <div>
                          <h3 className="text-sm font-bold text-gray-900">{wing}</h3>
                          <p className="text-xs text-gray-500">{wingSeats[0]?.subtitle}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {wingSeats.map((seat) => {
                          const seatId = seat.id;
                          const isOccupied = OCCUPIED_SEATS.has(seatId);
                          const isMine = myBooking?.spotId === spot.id && myBooking.seatId === seatId;
                          const isReserved = reservedSeatIds.has(seatId);
                          const isUnavailable = isOccupied || isReserved;
                          const isSelected = selectedSeat === seatId;
                          const label = isOccupied ? "Occupied" : isMine ? "Your reservation" : isReserved ? "Reserved" : "Available";

                          return (
                            <button key={seatId} type="button" aria-pressed={isSelected || isMine} disabled={isUnavailable || isLoading}
                              onClick={() => { setSelectedSeat(seatId); setNotice(""); }}
                              className={`rounded-xl border p-3 text-left transition ${isMine ? "border-blue-600 bg-blue-100 text-blue-900" : isOccupied ? "cursor-not-allowed border-red-200 bg-red-100 text-red-700" : isReserved ? "cursor-not-allowed border-amber-200 bg-amber-100 text-amber-900" : isSelected ? "border-blue-600 bg-blue-100 text-blue-900" : "border-green-200 bg-green-100 text-green-900 hover:bg-green-200"}`}>
                              <span className="flex items-center justify-between gap-1">
                                <span className="font-semibold">{seat.label}</span>
                                <span className="flex items-center gap-1">
                                  {seat.hasOutlet && <Plug className="h-3.5 w-3.5" aria-label="Power outlet" />}
                                  {seat.isQuiet && <VolumeX className="h-3.5 w-3.5" aria-label="Quiet area" />}
                                </span>
                              </span>
                              <span className="mt-1 block text-xs font-medium opacity-80">{seat.seatType}</span>
                              <span className="mt-1 block text-xs font-medium opacity-80">{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              ) : (
                <section className="rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="mb-3 text-sm font-bold text-gray-900">{spot.building} · {spot.name}</h3>
                  <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                    {SEAT_INFO.map((seat) => {
                      const seatId = seat.id;
                      const isOccupied = OCCUPIED_SEATS.has(seatId);
                      const isMine = myBooking?.spotId === spot.id && myBooking.seatId === seatId;
                      const isReserved = reservedSeatIds.has(seatId);
                      const isUnavailable = isOccupied || isReserved;
                      const isSelected = selectedSeat === seatId;
                      const label = isOccupied ? "Occupied" : isMine ? "Your reservation" : isReserved ? "Reserved" : "Available";
                      return (
                        <button key={seatId} type="button" aria-pressed={isSelected || isMine} disabled={isUnavailable || isLoading}
                          onClick={() => { setSelectedSeat(seatId); setNotice(""); }}
                          className={`rounded-xl border p-4 text-left font-semibold transition ${isMine ? "border-blue-600 bg-blue-100 text-blue-900" : isOccupied ? "cursor-not-allowed border-red-200 bg-red-100 text-red-700" : isReserved ? "cursor-not-allowed border-amber-200 bg-amber-100 text-amber-900" : isSelected ? "border-blue-600 bg-blue-100 text-blue-900" : "border-green-200 bg-green-100 text-green-900 hover:bg-green-200"}`}>
                          <span className="block">Seat {seatId}</span>
                          <span className="mt-1 block text-xs font-medium opacity-80">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </div>

          {selectedSeat !== null && !myBooking && (
            <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Reserve {seatLabel(selectedSeat)}</h3>
                  <p className="mt-1 text-sm text-gray-500">Choose how long you plan to study.</p>
                </div>
                <label className="text-sm font-medium text-gray-700">
                  Duration
                  <select value={durationHours} onChange={(event) => setDurationHours(Number(event.target.value))} className="mt-1 block rounded-lg border border-gray-300 bg-white px-3 py-2">
                    <option value={1}>1 hour</option>
                    <option value={2}>2 hours</option>
                    <option value={3}>3 hours</option>
                  </select>
                </label>
              </div>

              {user ? (
                <button type="button" onClick={reserveSeat} className="mt-5 w-full rounded-xl bg-[#1e462b] px-5 py-3 font-semibold text-white hover:bg-[#163520] sm:w-auto">
                  Confirm reservation
                </button>
              ) : (
                <Link href="/login" className="mt-5 inline-block rounded-xl bg-[#1e462b] px-5 py-3 font-semibold text-white hover:bg-[#163520]">
                  Sign in to reserve
                </Link>
              )}
            </div>
          )}

          {notice && <p role="status" className="mt-5 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-900">{notice}</p>}
        </section>
      </div>
    </main>
  );
}
