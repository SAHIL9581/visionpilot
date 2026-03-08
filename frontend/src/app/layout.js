import { Inter } from "next/font/google";
import "./globals.css";
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
        title: "VisionPilot — Autonomous AI Computer Control",
        description: "Multimodal AI agent for autonomous computer control",
};

export default function RootLayout({ children }) {
        return (
                <html lang="en" className="dark">
                        <body className={`${inter.className} bg-[#050a14]`}>{children}</body>
                </html>
        );
}
