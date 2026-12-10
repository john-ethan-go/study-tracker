
"use client";

import { useState } from "react";

export default function SeatPage() {

  // Seat currently selected for viewing
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);

  // Sample seat information
  const seats = [
    { id: 1, occupied: false },
    { id: 2, occupied: true },
    { id: 3, occupied: false },
    { id: 4, occupied: false },
    { id: 5, occupied: true },
    { id: 6, occupied: false },
    { id: 7, occupied: false },
    { id: 8, occupied: false },
    { id: 9, occupied: true },
    { id: 10, occupied: false },
    { id: 11, occupied: false },
    { id: 12, occupied: false },
  ];

  // Count available and occupied seats
  const availableSeats = seats.filter((seat) => !seat.occupied).length;
  const occupiedSeats = seats.filter((seat) => seat.occupied).length;
  

  return (
    <main className="min-h-screen bg-[#f5f8f3] p-6 md:p-10">

      <div className="mx-auto max-w-5xl">

        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            SAIT Study Spaces
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
            Find Your Study Spot
          </h1>

          <p className="mt-2 text-gray-500">
            Explore seat availability and find a place to study.
          </p>
        </div>

        {/* Study area information */}
        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-sm text-gray-500">Currently viewing</p>
              <h2 className="text-xl font-bold text-gray-900">
                Stan Grad Centre
              </h2>
              <p className="text-sm text-gray-500">
                Library Study Area
              </p>
            </div>

            <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
              {availableSeats} seats available
            </span>

          </div>

          {/* Seat statistics */}
          <div className="mt-8 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-green-50 p-5">
              <p className="text-sm text-green-700">Available</p>
              <p className="mt-1 text-3xl font-bold text-green-800">
                {availableSeats}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-5">
              <p className="text-sm text-red-700">Occupied</p>
              <p className="mt-1 text-3xl font-bold text-red-800">
                {occupiedSeats}
              </p>
            </div>

          </div>

          {/* Seat legend */}
          <div className="mt-8 flex flex-wrap gap-5 text-sm text-gray-600">

            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-md bg-green-500"></div>
              Available
            </div>

            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-md bg-red-500"></div>
              Occupied
            </div>

            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-md bg-blue-500"></div>
              Selected
            </div>

          </div>

          
{/* Seat Layout and Details */}
<div className="mt-8">

  {selectedSeat === null ? (

    // Show all seats first
    <div className="rounded-2xl bg-gray-50 p-6">

      <h2 className="mb-6 text-xl font-bold text-gray-900">
        Select a Seat
      </h2>

      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">

        {seats.map((seat) => (
          <button
            key={seat.id}
            disabled={seat.occupied}
            onClick={() => setSelectedSeat(seat.id)}
            className={`rounded-xl p-5 font-semibold transition
              ${
                seat.occupied
                  ? "bg-red-100 text-red-700 cursor-not-allowed"
                  : "bg-green-100 text-green-800 hover:bg-green-200"
              }`}
          >
            Seat {seat.id}
          </button>
        ))}

      </div>
    </div>

  ) : (

    // Show split screen after clicking a seat
    <div className="grid grid-cols-1 gap-6 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">

      {/* Left: Seat Image */}
      <div>

        <button
          onClick={() => setSelectedSeat(null)}
          className="mb-5 text-sm font-semibold text-green-700 hover:text-green-900"
        >
          ← Back to all seats
        </button>

        <h2 className="mb-4 text-2xl font-bold text-gray-900">
          Seat {selectedSeat}
        </h2>

        <img
          src="/seat-photo.jpg"
          alt="Study seat"
          className="h-64 w-full rounded-xl object-cover"
        />

      </div>

      {/* Right: Seat Information */}
      <div className="flex flex-col justify-center">

        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
          Seat Information
        </p>

        <h3 className="mt-2 text-xl font-bold text-gray-900">
          Your Study Space
        </h3>

        <div className="mt-6 space-y-4">

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Power Outlet</p>
            <p className="mt-1 font-semibold text-gray-800">
              {selectedSeat === 1 || selectedSeat === 3 || selectedSeat === 6
                ? "✓ Available"
                : "✕ Not Available"}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Quiet Space</p>
            <p className="mt-1 font-semibold text-gray-800">
              {selectedSeat === 1 || selectedSeat === 4 || selectedSeat === 7
                ? "✓ Yes"
                : "✕ No"}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Seat Type</p>
            <p className="mt-1 font-semibold text-gray-800">
              Individual Study Desk
            </p>
          </div>

        </div>

      </div>

    </div>

  )}

</div>


          {/* Selected seat information */}
          <div className="mt-6 rounded-xl border border-gray-100 bg-white p-4">

            {selectedSeat === null ? (
              <p className="text-sm text-gray-500">
                Select an available seat to view its details.
              </p>
            ) : (
              <p className="text-sm font-semibold text-blue-700">
                Seat {selectedSeat} is available to view.
              </p>
            )}

          </div>

          {/* QR information */}
          <div className="mt-6 rounded-xl bg-[#edf5e8] p-5">
            <h3 className="font-semibold text-gray-900">
              Ready to study?
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Seat check-in is handled separately through the campus QR check-in system.
            </p>
          </div>

        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Seat availability is displayed for viewing purposes.
        </p>

      </div>

    </main>
  );
}
