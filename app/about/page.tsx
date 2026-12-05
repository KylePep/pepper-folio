import HorizontalRoom from "./HorizontalRoom";

export default function AboutPage() {
  return (
    <HorizontalRoom>
      {/* The "room": as wide as its content, background tiles along its whole length */}
      <div className="flex h-full w-max bg-[url(/forestBackground.png)] bg-[length:auto_100%] bg-repeat-x">
        <section className="w-screen*.5 shrink-0 px-16 py-32 md:px-64">
          <h2 className="mb-4 text-3xl">About me</h2>
          <p>These things are about me</p>
        </section>

        <section className="w-screen*.5 shrink-0 px-16 py-32 md:px-64">
          <h2 className="mb-4 text-3xl">Projects</h2>
        </section>

        <section className="w-screen*.5 shrink-0 px-16 py-32 md:px-64">
          <h2 className="mb-4 text-3xl">Contact</h2>
        </section>
      </div>
    </HorizontalRoom>
  )
}