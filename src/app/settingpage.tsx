"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("study-tracker-notifications");
    if (saved !== null) setNotifications(JSON.parse(saved));
  }, []);

  function toggleNotifications() {
    const next = !notifications;
    setNotifications(next);
    localStorage.setItem("study-tracker-notifications", JSON.stringify(next));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-2xl mx-auto px-4 py-8">
        <Link
          href="/"
          className="inline-block mb-4 text-sm font-semibold text-[#1e462b] hover:underline"
        >
          ← Explore Campus
        </Link>

        <h1 className="text-2xl font-bold">Settings</h1>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 mt-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Notifications</p>
              <p className="text-xs text-slate-500">
                Get alerts when seats open up
              </p>
            </div>

            <button
              onClick={toggleNotifications}
              className={`w-11 h-6 rounded-full transition relative ${
                notifications ? "bg-[#1e462b]" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  notifications ? "translate-x-5" : ""
                }`}
              />
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={notifications}
              aria-label="Toggle seat availability notifications"
              onClick={toggleNotifications}
              className={`w-11 h-6 rounded-full transition relative ${
                notifications ? "bg-[#1e462b]" : "bg-slate-300"
              }`}
            ></button>
          </div>
        </div>
      </main>
    </div>
  );
}
