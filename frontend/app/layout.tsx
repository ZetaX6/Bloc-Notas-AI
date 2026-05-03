import "./globals.css";

export const metadata = {
  title: "Bloc Notas AI",
  description: "Bloc de notas con funciones de inteligencia artificial"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

