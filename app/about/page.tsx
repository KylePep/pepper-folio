import Character from "./Character";
import HorizontalRoom from "./HorizontalRoom";
import SideScrollGrid, { GridCell } from "./SideScrollGrid";

export default function AboutPage() {
  return (
    <>
      <HorizontalRoom>
        {/* The "room": as wide as its content, background tiles along its whole length */}
        <div className="flex h-full w-max bg-[url(/forestBackground.png)] bg-[length:auto_100%] bg-repeat-x">

          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={2} row={2} className="items-end">
              <div data-platform className="h-10 w-full bg-amber-900/50" />
            </GridCell>
            <GridCell col={3} row={2} className="items-end">
              <div data-platform className="h-20 w-full bg-amber-900/50" />
              <div data-platform className="h-30 w-full bg-amber-900/50" />
              <div data-platform className="h-20 w-full bg-amber-900/50" />
              <div data-platform className="h-10 w-full bg-amber-900/50" />
            </GridCell>
          </SideScrollGrid>

          <SideScrollGrid showGrid>
            <GridCell col={2} row={1} colSpan={2}>
              <div>
                <h2 className="mb-4 text-3xl">About me</h2>
                <p className="font-pixel-sans">How I got here</p>
              </div>
            </GridCell>

            <GridCell col={1} row={3} className="items-end">
              <div data-platform className="h-full w-full bg-amber-900/50" />
            </GridCell>

            <GridCell col={2} row={2} className="items-end">
              <div data-platform className="h-20 w-full bg-amber-900/50" />
            </GridCell>

            <GridCell col={3} row={2}>
              <div className="flex flex-col">
                <p className="font-pixel-sans text-xl">Scroll or drag to proceed</p>
                <div className="text-4xl text-center">→</div>
              </div>
            </GridCell>
          </SideScrollGrid>

          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              apple (spans two columns)
            </GridCell>
            <GridCell col={2} row={2} rowSpan={3}>
              orange (spans three rows)
            </GridCell>
          </SideScrollGrid>

          <SideScrollGrid cols={3} rows={3} showGrid>
            <GridCell col={1} row={1} colSpan={2}>
              apple (spans two columns)
            </GridCell>
            <GridCell col={2} row={2} rowSpan={3}>
              orange (spans three rows)
            </GridCell>
          </SideScrollGrid>
        </div>
      </HorizontalRoom>
      <Character floor={96} stepUp={6400} />
    </>
  )
}