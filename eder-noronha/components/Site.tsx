"use client";
import FirstDive from "./FirstDive";
import Header from "./Header";
import Hero from "./Hero";
import About from "./About";
import Experiences from "./Experiences";
import Performance from "./Performance";
import Booking from "./Booking";
import Footer from "./Footer";

export default function Site() {
  return (
    <>
      <a className="skip-link" href="#sobre">
        Pular para o conteúdo
      </a>
      <FirstDive />
      <Header />
      <main id="conteudo">
        <Hero />
        <About />
        <Experiences />
        <Performance />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
