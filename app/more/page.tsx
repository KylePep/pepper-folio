import TitleScreen from "@/components/TitleScreen";

export default function MorePage() {
  return (
    <TitleScreen
      id="more"
      title="More"
      subtitle="The Expansion Pack"
      accent="#ff5c3c"
      helpButtonClassName="top-4 left-4"
      description={
        <>
          <p>Open the Core Skills book and place skills into the rings of the circle.</p>
          <p>Fill the circle to summon my full kit and see the flair that comes with it.</p>
        </>
      }
      controls={[
        { keys: ["Click"], action: "Place a skill" },
        { keys: ["Click"], action: "Focus a ring" },
      ]}
      startLabel="Begin the Ritual"
    >
      <div className="h-full w-full bg-purple-800 px-64 py-32">
        <h2 className="text-3xl mb-4">Expansion Pack</h2>
        <p>Extra stuff</p>
      </div>
    </TitleScreen>
  )
}