import NavCart from "@/components/NavCart";

export default function Landing() {
  return (
    <div className="h-full w-full bg-slate-800 px-4 lg:px-64 py-16 lg:py-32">
      <h2 className="text-xl lg:text-3xl mb-4 text-center">Kyle&apos;s Pepper-folio</h2>
      <p></p>

      <div className="flex justify-center items-center w-full h-full font-pixel-mono">
        <NavCart
          key={"/about"}
          link={{ href: "/about", label: "About", subLabel: "Adventure", bgImage: "/forestBackground.png", fontColor: "#bc8fff" }}
          placement="floating"
        />
      </div>
    </div>
  );
}
