import type { ReactNode } from "react";
import Character from "./Character";
import HorizontalRoom from "./HorizontalRoom";
import SideScrollGrid, { GridCell } from "./SideScrollGrid";

/* ---------- Small helpers so each "world" reads like level data ---------- */

/** Static bubble hanging in the air: a level sign / headline. */
function Sign({ world, title, children }: { world?: string; title: string; children?: ReactNode }) {
  return (
    <div className="pixel-bubble flex flex-col gap-2">
      {world && <p className="font-pixel-sans text-sm uppercase opacity-70">{world}</p>}
      <h2 className="text-base lg:text-3xl">{title}</h2>
      {children && <p className="font-pixel-sans">{children}</p>}
    </div>
  );
}

/** Speech bubble the character "says" as it pops in. */
function Say({ children }: { children: ReactNode }) {
  return (
    <div className="text-black pixel-speech-bubble reveal-content">
      <p className="font-pixel-sans">{children}</p>
    </div>
  );
}

/** Platform anchored to the bottom of its cell. Height controls how high the character rises. */
const platformHeights = {
  full: "h-full",
  threeQuarter: "h-3/4",
  half: "h-1/2",
  quarter: "h-1/4",
} as const;

function Platform({ height = "full" }: { height?: keyof typeof platformHeights }) {
  return (
    <div className="flex h-full w-full items-end">
      <div data-platform className={`${platformHeights[height]} w-full bg-[url(/grass_block.png)] bg-cover scale-x-110`} />
    </div>
  );
}

/** Floating "+1" skill pickup. */
function Pickup({ label }: { label: string }) {
  return (
    <div className="pixel-bubble font-pixel-sans text-center text-xl">
      +1 {label}
    </div>
  );
}

/* ---------- The level ---------- */

export default function AboutPage() {
  return (
    <>
      <HorizontalRoom>
        <div className="flex h-full w-max bg-[url(/alien_hexagon.png)] bg-[length:auto_100%] bg-repeat-x [image-rendering:pixelated]">

          {/* START SCREEN */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={3}>
              <h1 className="text-3xl text-center leading-relaxed bg-red-800 p-4 border-4 border-black w-full mx-2">
                Adventure begins: <br /> About Me
              </h1>
            </GridCell>
            <GridCell col={3} row={2}>
              <div className="flex flex-col pixel-bubble">
                <p className="font-pixel-sans text-base lg:text-4xl text-center">Scroll or drag to proceed</p>
                <div className="text-base lg:text-4xl text-center">→</div>
              </div>
            </GridCell>
          </SideScrollGrid>

          {/* INTRO */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={2} colSpan={2}>
              <div className="text-black pixel-speech-bubble reveal-content">
                <h2 className="text-3xl">Alrighty,</h2>
                <p className="font-pixel-sans">Long road ahead.</p>
              </div>
            </GridCell>
            <GridCell col={3} row={2} className="items-start">
              <div className="text-black pixel-speech-bubble reveal-content">
                <h2 className="mb-4 text-3xl">About me</h2>
                <p className="font-pixel-sans">How I got here</p>
              </div>
            </GridCell>
            <GridCell col={3} row={3}>
              <Platform height="quarter" />
            </GridCell>
          </SideScrollGrid>

          {/* WORLD 1: THE GAMEMAKER YEARS — gentle step down off the intro ledge */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 1" title="Where It Started">
                In high school I made games in GameMaker. Small, buggy, and mine.
              </Sign>
            </GridCell>
            <GridCell col={1} row={3}>
              <Platform height="half" />
            </GridCell>
            <GridCell col={3} row={2}>
              <Say>My biggest hit? A game I built to ask my date to prom. She said yes.</Say>
            </GridCell>
            <GridCell col={3} row={3}>
              <Platform height="quarter" />
            </GridCell>
          </SideScrollGrid>

          {/* WORLD 2: THE LONG SIDE QUEST — deliberately long and flat, it's the grind */}
          <SideScrollGrid cols={4} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 2" title="10 Years in Retail">
                Almost a decade as a retail manager: leading teams and solving problems under pressure.
              </Sign>
            </GridCell>
            <GridCell col={3} row={2} colSpan={2}>
              <Say>...but on my nights off, I kept coming back to code.</Say>
            </GridCell>
            {/* Low, even floor: no rises here */}
            <GridCell col={1} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={3} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={4} row={3}><Platform height="quarter" /></GridCell>
          </SideScrollGrid>

          {/* WORLD 3: THE TRAINING ARC — a staircase up, collecting skills */}
          <SideScrollGrid cols={4} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 3" title="All In">
                I joined Boise Codeworks' full stack cohort and coded nearly every day.
              </Sign>
            </GridCell>
            <GridCell col={3} row={1}><Pickup label="VUE" /></GridCell>
            <GridCell col={4} row={1}><Pickup label="REACT" /></GridCell>
            <GridCell col={2} row={2} className="items-start">
              <Say >Lunch breaks. After overnight shifts. Every night off.</Say>
            </GridCell>
            <GridCell col={3} row={2}><Pickup label=".NET" /></GridCell>
            <GridCell col={4} row={2}><Pickup label="POSTGRES" /></GridCell>
            <GridCell col={1} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="half" /></GridCell>
            <GridCell col={3} row={3}><Platform height="threeQuarter" /></GridCell>
            <GridCell col={4} row={3}><Platform /></GridCell>
          </SideScrollGrid>

          {/* WORLD 4: BOSS RUSH — high ground for the boss fight */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 4" title="Boss Rush: 2nd Place">
                24-hour code jams. My team's game World War Dragon took second with a shared world every player changed.
              </Sign>
            </GridCell>
            {/* TODO: dragon silhouette art could live in col 3, row 1 */}
            <GridCell col={3} row={1}>
              <a href="/projects" className="pixel-bubble font-pixel-sans block text-center">
                View project →
              </a>
            </GridCell>
            <GridCell col={2} row={2} className="items-start">
              <Say>24 hours. No sleep. Worth it.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform /></GridCell>
            <GridCell col={2} row={3}><Platform /></GridCell>
            <GridCell col={3} row={3}><Platform height="half" /></GridCell>
          </SideScrollGrid>

          {/* WORLD 5: FIRST LOOT */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 5" title="Shipping for Real">
                Before landing a job, I was already building full stack apps and real websites for real clients.
              </Sign>
            </GridCell>
            <GridCell col={3} row={1} className="items-end">
              <Say>Real users. Real deadlines. Real feedback.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="half" /></GridCell>
            <GridCell col={2} row={3}><Platform height="threeQuarter" /></GridCell>
            <GridCell col={3} row={3}><Platform /></GridCell>
          </SideScrollGrid>

          {/* WORLD 6: LEVEL UP — the peak of the level */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={3}>
              <div className="pixel-bubble text-center">
                <p className="text-5xl">LEVEL UP!</p>
                <p className="font-pixel-sans mt-2">Software Engineer, unlocked.</p>
              </div>
            </GridCell>
            <GridCell col={2} row={2} colSpan={2} className="items-start">
              <Say>After almost a year of grinding, I landed my first role. I gave it everything, and gained a party of friends I still adventure with.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="threeQuarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="half" /></GridCell>
            <GridCell col={3} row={3}><Platform height="half" /></GridCell>
          </SideScrollGrid>

          {/* WORLD 7: CONTINUE? — sharp drop, then the climb back */}
          <SideScrollGrid cols={4} rows={3} showGrid>
            <GridCell col={1} row={1}>
              <div className="pixel-bubble text-center">
                <p className="text-4xl">GAME OVER?</p>
              </div>
            </GridCell>
            <GridCell col={1} row={2}>
              <Say>Then came layoffs.</Say>
            </GridCell>
            <GridCell col={2} row={1}>
              <div className="pixel-bubble text-center">
                <p className="text-3xl">CONTINUE?</p>
                <p className="font-pixel-sans">▶ YES&nbsp;&nbsp;&nbsp;NO</p>
              </div>
            </GridCell>
            <GridCell col={3} row={1} colSpan={2}>
              <Sign world="World 7" title="Respawn">
                I built PartyUp, a matchmaking app that finds your next party for multiplayer games, and started contracting, including rebuilding Combat Sport Supply.
              </Sign>
            </GridCell>
            <GridCell col={3} row={2} colSpan={2}>
              <Say>Nah. I hit continue.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={3} row={3}><Platform height="half" /></GridCell>
            <GridCell col={4} row={3}><Platform height="threeQuarter" /></GridCell>
          </SideScrollGrid>

          {/* WORLD 8: THIS LEVEL */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              <Sign world="World 8" title="A Love Letter to the Frontend">
                Full stack lets me build bigger things, from the database to Docker. The frontend is where my heart is.
              </Sign>
            </GridCell>
            <GridCell col={3} row={2}>
              <Say>You're standing in proof.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="threeQuarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="half" /></GridCell>
            <GridCell col={3} row={3}><Platform height="half" /></GridCell>
          </SideScrollGrid>

          {/* SAVE POINT — a calm, flat breather */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={2} row={1}>
              <Sign title="Save Point">Off the clock.</Sign>
            </GridCell>
            <GridCell col={2} row={2} colSpan={2}>
              <Say>Raised on Zelda, Mega Man X, and Dragon Ball. Still lost in Skyrim.</Say>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={3} row={3}><Platform height="quarter" /></GridCell>
          </SideScrollGrid>

          {/* FINISH FLAG */}
          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={2}>
              <Say>That's the story so far.</Say>
            </GridCell>
            <GridCell col={2} row={1} colSpan={2}>
              <Sign title="Player 2 Wanted">I'm looking for my next team. Let's build something.</Sign>
            </GridCell>
            {/* TODO: swap in your real URLs */}
            <GridCell col={2} row={2} colSpan={2}>
              <nav className="pixel-bubble font-pixel-sans flex flex-wrap justify-center gap-4">
                <a href="/resume.pdf">Résumé</a>
                <a href="https://github.com/YOUR_HANDLE">GitHub</a>
                <a href="https://linkedin.com/in/YOUR_HANDLE">LinkedIn</a>
                <a href="mailto:YOU@example.com">Email</a>
              </nav>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="quarter" /></GridCell>
            <GridCell col={2} row={3}><Platform height="half" /></GridCell>
            <GridCell col={3} row={3}><Platform height="threeQuarter" /></GridCell>
          </SideScrollGrid>

          <SideScrollGrid showGrid>
            <GridCell col={1} row={2} colSpan={3} rowSpan={1}>
              <Sign title="The future is still so much bigger than the past."></Sign>
            </GridCell>
            <GridCell col={1} row={3}><Platform height="threeQuarter" /></GridCell>

          </SideScrollGrid>

        </div>
      </HorizontalRoom>
      <Character floor={16} stepUp={6400} />
    </>
  );
}