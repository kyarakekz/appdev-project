import Link from "next/link";

export default function AboutPage() {
  return (
    <section className="mx-auto my-8 w-full max-w-4xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
      <p className="mb-2 text-xs font-bold tracking-[0.2em] text-teal-700">
        BULAN · SORSOGON
      </p>
      <h1 className="text-3xl font-bold text-slate-900">About Us</h1>
      <p className="mt-5 text-base leading-7 text-slate-700">
        The Municipal Tourism, Culture &amp; Arts Office of Bulan supports
        visitors and the community with local tourism information and services.
        This portal brings visitor registration, attraction information,
        facility borrowing, and office contact details together in one place.
      </p>
      <Link
        className="mt-6 inline-block font-semibold text-teal-800 hover:underline"
        href="/contacts"
      >
        Contact MTCAO →
      </Link>
    </section>
  );
}