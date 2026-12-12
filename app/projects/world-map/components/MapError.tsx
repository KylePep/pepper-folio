export function MapError({ message }: { message: string }) {
  return (
    <div className="absolute bottom-4 left-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
      Map failed to load: {message}
    </div>
  );
}
