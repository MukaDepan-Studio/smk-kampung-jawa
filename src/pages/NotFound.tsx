import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page-container grid min-h-[80svh] content-center gap-6 pb-24 pt-36">
      <p className="eyebrow">404</p>
      <h1 className="display-serif max-w-2xl text-5xl md:text-7xl">
        Halaman ini tidak dijumpai.
      </h1>
      <p className="max-w-md text-ink-soft">
        Pautan mungkin telah berubah. Kembali ke laman utama atau gunakan navigasi di atas.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex w-fit items-center gap-3 rounded-full bg-brand px-6 py-3 text-sm font-medium text-surface"
      >
        Kembali ke laman utama
      </Link>
    </div>
  );
}
