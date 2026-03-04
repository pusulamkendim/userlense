import type { Metadata } from "next";
import { Providers } from "./providers";

// TODO: Update title and description for your app
export const metadata: Metadata = {
  title: "My App",
  description: "Built with Userlense",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
