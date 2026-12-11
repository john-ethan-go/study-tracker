'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
  name: string;
  email: string;
  studentId: string;
  program: string;
}

// Pre-made test student accounts for demoing
export const TEST_STUDENTS: (User & { password: string })[] = [
  {
    name: 'Test Student',
    email: 'Test.student@edu.sait.ca',
    password: '12345678',
    studentId: '000914821',
    program: 'Software Development',
  },
  {
    name: 'Test Student1',
    email: 'Test.student1@edu.sait.ca',
    password: '12345678',
    studentId: '000842190',
    program: 'Interactive Design',
  },
];

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('study_tracker_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check pre-made test students
    const matchedTestUser = TEST_STUDENTS.find(
      (s) => s.email.toLowerCase() === normalizedEmail && s.password === password
    );

    if (matchedTestUser) {
      const { password: _, ...safeUser } = matchedTestUser;
      setUser(safeUser);
      localStorage.setItem('study_tracker_user', JSON.stringify(safeUser));
      return { success: true };
    }

    // 2. Check if user created a new account during this session
    const savedAccountsRaw = localStorage.getItem('study_tracker_accounts');
    const savedAccounts: (User & { password: string })[] = savedAccountsRaw
      ? JSON.parse(savedAccountsRaw)
      : [];

    const matchedCustomUser = savedAccounts.find(
      (s) => s.email.toLowerCase() === normalizedEmail && s.password === password
    );

    if (matchedCustomUser) {
      const { password: _, ...safeUser } = matchedCustomUser;
      setUser(safeUser);
      localStorage.setItem('study_tracker_user', JSON.stringify(safeUser));
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid student email or password.',
    };
  };

  const signup = (name: string, email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    const newUser: User & { password: string } = {
      name: name.trim(),
      email: normalizedEmail,
      password,
      studentId: `000${Math.floor(100000 + Math.random() * 900000)}`,
      program: 'SAIT Student',
    };

    const savedAccountsRaw = localStorage.getItem('study_tracker_accounts');
    const savedAccounts = savedAccountsRaw ? JSON.parse(savedAccountsRaw) : [];
    savedAccounts.push(newUser);
    localStorage.setItem('study_tracker_accounts', JSON.stringify(savedAccounts));

    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    localStorage.setItem('study_tracker_user', JSON.stringify(safeUser));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('study_tracker_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}