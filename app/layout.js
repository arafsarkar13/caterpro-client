import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ChatWidget from "@/components/chat-widget";
import Providers from "@/components/providers";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: "CaterPro | Catering Service Management Platform",
  description:
    "Explore catering packages, book your event, and pay after the service is delivered.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Navbar />
        <div className="flex min-h-[calc(100vh-4rem)] flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <ChatWidget />
        <Providers />
      </body>
    </html>
  );
}
