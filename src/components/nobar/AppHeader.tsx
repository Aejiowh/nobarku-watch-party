import { Link, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, RotateCcw, ShieldCheck, Store, Ticket, User } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useNobar } from "@/lib/nobar/store";
import { cn } from "@/lib/utils";

const navBase =
  "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200";
const navIdle = "text-muted-foreground hover:bg-muted hover:text-foreground";
const navActive = "bg-accent text-accent-foreground";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path
        d="M14 24a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v4a4 4 0 0 0 0 8v4a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4v-4a4 4 0 0 0 0-8z"
        className="fill-primary-foreground"
      />
      <path d="M28 26.5v11l9.5-5.5z" className="fill-primary" />
    </svg>
  );
}

export function AppHeader() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const { reset } = useNobar();
  const isAdmin = pathname.startsWith("/admin");

  const nav = isAdmin ? (
    <Link to="/admin" className={cn(navBase, navActive)}>
      <LayoutDashboard className="size-4" aria-hidden /> Dashboard Admin
    </Link>
  ) : (
    <>
      <Link to="/" className={cn(navBase, pathname === "/" ? navActive : navIdle)}>
        <Store className="size-4" aria-hidden /> Etalase Sesi
      </Link>
      <Link
        to="/tiket"
        className={cn(navBase, pathname.startsWith("/tiket") ? navActive : navIdle)}
      >
        <Ticket className="size-4" aria-hidden /> Booking &amp; Tiket Saya
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <BrandMark className="size-9" />
          <span className="text-lg font-extrabold tracking-tight text-foreground">
            Nobar<span className="text-primary">Ku</span>
          </span>
        </Link>

        <nav aria-label="Halaman utama" className="ml-4 hidden items-center gap-1 md:flex">
          {nav}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div
            role="group"
            aria-label="Ganti mode"
            className="flex items-center rounded-full border bg-card p-1 shadow-xs"
          >
            <Link
              to="/"
              aria-label="Mode Client (Penonton/Peserta)"
              aria-current={!isAdmin ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 sm:text-sm",
                !isAdmin
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <User className="size-4" aria-hidden />
              <span>
                <span className="hidden sm:inline">Mode </span>Client
              </span>
            </Link>
            <Link
              to="/admin"
              aria-label="Mode Admin (Host/Penyelenggara)"
              aria-current={isAdmin ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 sm:text-sm",
                isAdmin
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ShieldCheck className="size-4" aria-hidden />
              <span>
                <span className="hidden sm:inline">Mode </span>Admin
              </span>
            </Link>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-full bg-card px-3"
                aria-label="Reset Data Mockup"
              >
                <RotateCcw aria-hidden />
                <span className="hidden lg:inline">Reset Data Mockup</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl bg-card sm:rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Reset data mockup?</AlertDialogTitle>
                <AlertDialogDescription>
                  Semua sesi, booking, dan status pembayaran akan dikembalikan ke data contoh awal.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Batal</AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-full"
                  onClick={() => {
                    reset();
                    toast.success("Data mockup dikembalikan ke awal");
                  }}
                >
                  Ya, Reset Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <nav
        aria-label="Halaman utama"
        className="flex items-center gap-1 overflow-x-auto border-t px-4 py-2 md:hidden"
      >
        {nav}
      </nav>
    </header>
  );
}
