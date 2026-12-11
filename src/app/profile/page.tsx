"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../authentication/AuthContext";

export default function ProfilePage() {
  const { user, logout, isLoading } = useAuth();

  // Live check-in status synced with ScanPage
  const [activeVisit, setActiveVisit] = useState<{ table: string; endsAt: number } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("study-tracker-camera-demo");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.endsAt > Date.now()) {
        setActiveVisit(parsed);
      }
    }
  }, []);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f3f7ef] flex items-center justify-center">
        <p className="text-slate-500 text-sm">Loading profile...</p>
      </main>
    );
  }

  const student = user
    ? {
        ...user,
        year: "2nd Year",
        initials: user.name
          .split(" ")
          .map((word: string) => word[0])
          .join("")
          .toUpperCase(),
      }
    : {
        name: "Guest Student",
        email: "Not signed in",
        studentId: "—",
        program: "Software Development",
        year: "2nd Year",
        initials: "GS",
      };

  const studyHours = 24;
  const studySessions = 12;
  const favouriteSpaces = [
    "Stan Grad Centre",
    "Aldred Centre",
    "Senator Burns Building",
  ];

  return (
    <main className="min-h-screen bg-[#f3f7ef] p-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="font-semibold text-[#1e462b] hover:underline">
            ← Explore Campus
          </Link>
          <Link href="/settings" className="text-sm font-semibold text-slate-600 hover:text-slate-900">
            Settings →
          </Link>
        </div>

        {/* Page Heading */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
            <p className="text-gray-500 mt-2">
              Manage your student information and study activity.
            </p>
          </div>

          {user ? (
            <button
              onClick={logout}
              className="bg-red-100 text-red-700 px-5 py-2 rounded-xl hover:bg-red-200 transition font-semibold cursor-pointer"
            >
              Log Out
            </button>
          ) : (
            <Link
              href="/login"
              className="bg-[#1e462b] text-white px-5 py-2 rounded-xl hover:opacity-90 transition font-semibold"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-2xl p-8 mt-8 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-[#d8efbe] flex items-center justify-center text-3xl font-bold text-green-800">
              {student.initials}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{student.name}</h2>
              <p className="text-gray-500">{student.email}</p>
              <span className="inline-block mt-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                Student
              </span>
            </div>
          </div>

          <hr className="my-6" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-400">Student ID</p>
              <p className="font-semibold text-gray-800">{student.studentId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Program</p>
              <p className="font-semibold text-gray-800">{student.program}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Academic Year</p>
              <p className="font-semibold text-gray-800">{student.year}</p>
            </div>
          </div>
        </div>

        {/* Study Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <p className="text-gray-500">Study Hours</p>
            <h2 className="text-3xl font-bold text-green-700 mt-2">{studyHours} hrs</h2>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <p className="text-gray-500">Study Sessions</p>
            <h2 className="text-3xl font-bold text-green-700 mt-2">{studySessions}</h2>
          </div>
        </div>

        {/* Currently Studying (Live from QR Scan) */}
        <div className="bg-white rounded-2xl p-6 mt-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">Currently Studying</h2>

          {activeVisit ? (
            <div className="mt-4 bg-green-50 rounded-xl p-5 flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-semibold text-green-800">
                  Table {activeVisit.table}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  Ends at{" "}
                  {new Date(activeVisit.endsAt).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <span className="inline-block mt-3 text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full">
                  Checked In
                </span>
              </div>
              <Link
                href="/scan"
                className="rounded-xl bg-[#1e462b] px-4 py-2 text-sm font-semibold text-white"
              >
                Manage Check-In
              </Link>
            </div>
          ) : (
            <div className="mt-4 bg-slate-50 rounded-xl p-5 flex items-center justify-between flex-wrap gap-4">
              <p className="text-sm text-slate-600">You are not checked into a table right now.</p>
              <Link
                href="/scan"
                className="rounded-xl bg-[#1e462b] px-4 py-2 text-sm font-semibold text-white"
              >
                Scan Table QR
              </Link>
            </div>
          )}
        </div>

        {/* Favourite Study Spaces */}
        <div className="bg-white rounded-2xl p-6 mt-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">Favourite Study Spaces</h2>
          <div className="mt-4 space-y-3">
            {favouriteSpaces.map((space) => (
              <div key={space} className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl">
                <span className="text-green-700">★</span>
                <p className="text-gray-700 font-medium">{space}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}