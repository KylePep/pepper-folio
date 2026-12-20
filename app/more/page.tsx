import TitleScreen from "@/components/TitleScreen";
import DungeonRoom from "./DungeonRoom";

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
          <p>Step into the dungeon where I keep everything that isn&apos;t work.</p>
          <p>Look around, and open whatever glows to read about it.</p>
        </>
      }
      controls={[
        { keys: ["Mouse"], action: "Look around" },
        { keys: ["Drag"], action: "Look around (touch)" },
        { keys: ["Click"], action: "Open an object" },
        { keys: ["Tab"], action: "Move between objects" },
        { keys: ["Esc"], action: "Close a panel" },
      ]}
      startLabel="Enter the Dungeon"
    >
      <DungeonRoom />
    </TitleScreen>
  )
}