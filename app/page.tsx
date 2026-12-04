
export default function Home() {
  return (
    <>
      <main className="flex flex-1 w-full max-w-5xl flex-col mx-auto gap-16 py-16">
        <article className="flex flex-col gap-4">
          <h2>
            Next header
          </h2>
          <p className="font-pixel-sans">Dun Dun DUNNNNNN</p>
          <section>
            <h3>Sub-section</h3>
            <p className="font-pixel-sans">details and things</p>
          </section>
        </article>

        <aside>
          <h3>Sidebar</h3>
          <p className="font-pixel-sans">Related links and widgets.</p>
        </aside>
      </main>


    </>
  );
}
