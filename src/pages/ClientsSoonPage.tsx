import React, { Suspense, lazy } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { routeLoaders } from '../lib/routePrefetch';

const BookingFlow = lazy(routeLoaders.BookingFlow);

export function ClientsSoonPage() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <main
        dir="rtl"
        role="status"
        className="min-h-[60vh] flex items-center justify-center pt-[120px] px-4 text-sm text-[var(--pnh-text-muted)]"
      >
        در حال بررسی حساب…
      </main>
    );
  }
  if (!user) {
    const query = new URLSearchParams(window.location.search);
    if (query.has('zibal')) {
      const target = encodeURIComponent('/booking?' + query.toString());
      return <Navigate replace to={'/auth-soon?mode=login&redirect=' + target} />;
    }
    return <Navigate replace to="/auth-soon?mode=signup&redirect=/booking" />;
  }
  return (
    <Suspense
      fallback={
        <main
          dir="rtl"
          role="status"
          className="min-h-[60vh] flex items-center justify-center pt-[120px] px-4 text-sm text-[var(--pnh-text-muted)]"
        >
          در حال بارگذاری سامانه رزرو…
        </main>
      }
    >
      <BookingFlow key={user.id} initialName={user.user_metadata?.full_name || ''} />
    </Suspense>
  );
}
