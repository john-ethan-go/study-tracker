"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../authentication/AuthContext";
import { SPOTS } from "../spotsData";

type Booking = {
  id: string;
  spotId: string;
  seatId: number;
  studentId: string;
  studentName: string;
  expiresAt: number;
};

const BOOKINGS_KEY = "study-tracker-demo-bookings";

function readMyBooking(studentId: string): Booking | null {
  try {
    const saved = localStorage.getItem(BOOKINGS_KEY);
    const bookings = saved ? (JSON.parse(saved) as Booking[]) : [];
    return bookings.find(
      (booking) => booking.studentId === studentId && booking.expiresAt > Date.now(),
    ) ?? null;
  } catch {
    return null;
  }
}

export default function CheckInQrPage() {
  const { user, isLoading } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setBooking(null);
      setLoaded(true);
      return;
    }

    const syncBooking = () => setBooking(readMyBooking(user.studentId));
    syncBooking();
    setLoaded(true);
    window.addEventListener("storage", syncBooking);
    window.addEventListener("focus", syncBooking);
    return () => {
      window.removeEventListener("storage", syncBooking);
      window.removeEventListener("focus", syncBooking);
    };
  }, [user]);

  const spot = booking ? SPOTS.find((candidate) => candidate.id === booking.spotId) : null;
  const qrValue = booking
    ? JSON.stringify({
        type: "study-tracker-demo-booking",
        bookingId: booking.id,
        studentId: booking.studentId,
        spotId: booking.spotId,
        seatId: booking.seatId,
        expiresAt: booking.expiresAt,
      })
    : "";

  return (
    <main className="min-h-screen bg-[#f5f8f3] px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto grid max-w-xl gap-6">
        <Link href="/" className="w-fit font-semibold text-green-800 hover:underline">
          ← Explore campus map
        </Link>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm md:p-9">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-green-800">Study Tracker</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">My Check-in QR</h1>
          <p className="mt-2 text-slate-600">Show this code to check in to your reserved study seat.</p>

          {isLoading || !loaded ? (
            <p className="py-12 text-slate-600">Loading your reservation…</p>
          ) : !user ? (
            <div className="mt-8 rounded-2xl bg-slate-50 p-6">
              <p className="font-semibold">Sign in to view your check-in QR.</p>
              <Link href="/login" className="mt-4 inline-flex rounded-xl bg-[#1e462b] px-5 py-3 font-semibold text-white">
                Student login
              </Link>
            </div>
          ) : !booking ? (
            <div className="mt-8 rounded-2xl bg-slate-50 p-6">
              <p className="font-semibold">You don’t have an active seat reservation yet.</p>
              <Link href="/seatpage" className="mt-4 inline-flex rounded-xl bg-[#1e462b] px-5 py-3 font-semibold text-white">
                Reserve a seat
              </Link>
            </div>
          ) : (
            <>
              <div className="mx-auto mt-7 w-fit rounded-2xl border border-slate-200 bg-white p-4">
                <QRCodeSVG value={qrValue} size={256} level="M" includeMargin />
              </div>
              <h2 className="mt-5 text-xl font-bold">{spot?.label ?? "Study spot"} · Seat {booking.seatId}</h2>
              <p className="mt-1 text-slate-600">Reserved for {booking.studentName}</p>
              <p className="mt-1 text-sm text-slate-500">
                Expires {new Date(booking.expiresAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
              </p>
              <p className="mt-5 rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900">
                Demo QR: the reservation is saved in this browser and is not verified by a live campus check-in system.
              </p>
            </>
          )}
        </section>

        <Link href="/scan" className="text-center font-semibold text-green-800 hover:underline">
          Need to scan a table QR? Open the camera scanner →
        </Link>
      </div>
    </main>
  );
}
