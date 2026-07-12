export default function Footer() {
  return (
    <footer className="border-t border-line bg-white px-4 py-4 sm:px-6 lg:px-8">
      <p className="text-xs text-zinc-500">
        Copyright {new Date().getFullYear()} MyApp. Built for private dashboard workflows.
      </p>
    </footer>
  );
}
