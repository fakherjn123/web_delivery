"use client";

import { useState, useEffect } from "react";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { checkAdminSession } from "@/lib/data/admin-store";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((authenticated) => {
      if (!active) return;
      setIsAuthenticated(authenticated);
      setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!mounted) return null;

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={() => setIsAuthenticated(true)} />;
  }

  return <AdminDashboard onLogout={() => setIsAuthenticated(false)} />;
}
