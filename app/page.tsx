
export default function Home() {
  return (
    <>
      <header className="flex flex-1 flex-col w-full max-w-3xl mx-auto items-center bg-gray-900">
        <h1 className="text-4xl">PEPPER-FOLIO</h1>
        <nav>
          <ul>
            <li>Stuff</li>
            <li>Things</li>
          </ul>
        </nav>
      </header>

      <main className="flex flex-1 w-full max-w-3xl flex-col mx-auto items-center py-32 px-16 gap-16 bg-gray-950">
        <article>
          <h2>
            Next header
          </h2>
          <p>Dun Dun DUNNNNNN</p>
          <section>
            <h3>Sub-section</h3>
            <p>details and things</p>
          </section>
        </article>

        <aside>
          <h3>Sidebar</h3>
          <p>Related links and widgets.</p>
        </aside>
      </main>

      <footer className="flex flex-1 flex-col w-full max-w-3xl mx-auto bg-gray-900 items-center">
        <p>Copy right sub bro</p>
      </footer>
    </>
  );
}
