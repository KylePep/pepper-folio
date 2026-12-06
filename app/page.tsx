import NavCart from "@/components/NavCart";

export default function Landing() {
  return (
    <div className="h-full w-full bg-slate-800 px-64 py-32">
      <h2 className="text-3xl mb-4 text-center">Kyle&apos;s Pepper-folio</h2>
      <p></p>

      <div className="flex justify-center items-center w-full h-full font-pixel-mono">
        <NavCart
          key={"/home"}
          link={{ href: "/home", label: "Home" }}
          placement="floating"
        />
      </div>
    </div>
  );
}
