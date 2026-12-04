
export default function Home() {
  return (
    <>
      <header className="flex flex-1 flex-col w-full max-w-3xl mx-auto">
        <h1 className="text-4xl font-pixel-mono">PEPPER-FOLIO</h1>
        <nav>
          <ul className="font-pixel-sans">
            <li>Stuff</li>
            <li>Things</li>
          </ul>
        </nav>
      </header>

      <main className="flex flex-1 w-full max-w-3xl flex-col mx-auto gap-16">
        <article className="flex flex-col gap-4">
          <h2 className="font-pixel-mono">
            Next header
          </h2>
          <p className="font-pixel-sans">Dun Dun DUNNNNNN</p>
          <section>
            <h3 className="font-pixel-mono">Sub-section</h3>
            <p className="font-pixel-sans">details and things</p>
          </section>
        </article>

        <aside>
          <h3 className="font-pixel-mono">Sidebar</h3>
          <p className="font-pixel-sans">Related links and widgets.</p>
        </aside>
      </main>

      <footer className="flex flex-1 flex-col w-full max-w-3xl mx-auto font-pixel-mono">
        <p>Copy right sub bro</p>
      </footer>
    </>
  );
}
