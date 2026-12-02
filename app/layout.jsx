import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/instrument-sans";
import "lenis/dist/lenis.css";
import Smooth from "@/components/Smooth";
import "./globals.css";

export const metadata = {
  title: "Ravel House — A house taking shape",
  description: "A residential construction showcase. Follow the build, explore the rooms in daylight and after dark, and see how the house comes together in plan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Smooth />
        <a className="skip-link" href="#residence">Skip to the residence</a>
        {children}
      </body>
    </html>
  );
}
