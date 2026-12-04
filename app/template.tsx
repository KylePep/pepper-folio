import { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="channel-change relative w-full h-full px-64 py-32">
      {children}
      <div className="tv-static" aria-hidden="true" />
    </div>
  )
}