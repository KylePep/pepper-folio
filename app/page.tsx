import NavCart from "@/components/NavCart";
import PixelParticles from "@/components/PixelParticles";

export default function Landing() {
  return (
    <div className="relative isolate overflow-hidden h-full w-full px-4 lg:px-64 py-16 lg:py-32">
      <PixelParticles className="absolute inset-0 -z-10 w-full h-full" />

      <h2 className="text-xl lg:text-3xl mb-4 text-center text-[#ffec27]">
        Kyle&apos;s Pepper-folio
      </h2>

      <div className="flex justify-center items-center w-full h-full font-pixel-mono">
        <NavCart
          key={"/about"}
          link={{ href: "/about", label: "About", subLabel: "Adventure", bgImage: "/forestBackground.png", accentColor: "#ff9d00" }}
          placement="floating"
        />
      </div>
    </div>
  );
}