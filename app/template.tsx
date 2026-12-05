import { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="channel-change relative w-full h-full">
      {children}
      <div className="tv-static" aria-hidden="true" />
    </div>
  )
}