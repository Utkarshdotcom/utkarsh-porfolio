import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import SheetCounter from "@/components/SheetCounter";
import { About, Bench, Contact, Explorations, Loves, Notes, Work } from "@/components/Sections";

export default function Page() {
  return (
    <>
      <div id="top" />
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Bench />
        <Loves />
        <Explorations />
        <About />
        <Notes />
      </main>
      <Contact />
      <SheetCounter />
    </>
  );
}
