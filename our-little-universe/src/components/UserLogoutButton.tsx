'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function UserLogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/user/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <div className="fixed top-4 left-4 z-50">
      <button
        type="button"
        onClick={handleLogout}
        className="glass-card flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-rose-900 transition hover:scale-105 cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5 text-rose-600" />
        <span>Logout</span>
      </button>
    </div>
  );
}
