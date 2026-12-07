import Link from "next/link";

const services = [
  {
    title: "Tourist Registration",
    description: "Register your visit to Bulan.",
    href: "/register",
  },
  {
    title: "Attraction Directory",
    description: "Browse attractions and destinations around Bulan.",
    href: "/attractions",
  },
  {
    title: "Borrowing Facilities & Equipment",
    description: "View available items and submit a reservation request.",
    href: "/borrowing",
  },
  {
    title: "Contact MTCAO",
    description: "Find contact information and send an inquiry.",
    href: "/contacts",
  },
];

export default function ServicesPage() {
  return (
    <section className="my-8">
      <header className="mb-6 text-center">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-teal-700">
          BULAN · SORSOGON
        </p>
        <h1 className="text-3xl font-bold text-slate-900">Services</h1>
        <p className="mt-2 text-slate-600">
          Choose a service to plan your visit or explore Bulan.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <Link
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            href={service.href}
            key={service.title}
          >
            <h2 className="text-lg font-bold text-teal-900">
              {service.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {service.description}
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-teal-800">
              Open service →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}