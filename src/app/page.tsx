import { Desk } from "@/components/Desk/Desk";
import { Prologue } from "@/components/Prologue/Prologue";
import { Journey } from "@/components/Journey/Journey";
import { Letter } from "@/components/Letter/Letter";
import { Footer } from "@/components/Footer/Footer";

export default function Home() {
  return (
    <>
      <Desk />
      <Prologue />
      <Journey />
      <Letter />
      <Footer />
    </>
  );
}
