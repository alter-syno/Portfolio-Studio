import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/UI/Common/ToastProvider";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
