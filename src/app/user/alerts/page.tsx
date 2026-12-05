import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MyList from "@/components/account/MyList";

export const metadata: Metadata = { title: "My list · Price alerts | Nook" };

export default function AlertsPage() {
  return (
    <>
      <Header variant="inner" />
      <MyList />
      <Footer />
    </>
  );
}
