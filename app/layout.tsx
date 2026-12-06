import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { ToastContainer } from "react-toastify";
import StoreProvider from "@/store/store-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PulseFlow",
  description: "Welcome to PulseFlow",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        {/* <div className="absolute inset-0 bg-gradient-to-br from-sky-500/40 via-sky-700/50 to-black" /> */}
        <StoreProvider>
          <Providers><ToastContainer
            position="top-left"
            autoClose={3000}
            theme="colored"
          />
            {children}
          </Providers>
        </StoreProvider>
      </body>
    </html>
  );
}
