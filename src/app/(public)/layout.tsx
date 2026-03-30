import { cookies } from "next/headers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const currentCity = cookieStore.get("tickethub_city")?.value ?? "Kochi";

  return (
    <div className="flex-1 flex flex-col min-h-full">
      <Header currentCity={currentCity} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
