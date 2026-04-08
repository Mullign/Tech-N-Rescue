import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-teal-50 to-slate-50">
      <header className="border-b border-teal-100/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-semibold text-teal-900">
            Tech n Rescue
          </span>
          <Link
            href="/login"
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Staff login
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-800">
          Asset Intake &amp; Repair Tracker
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          From donation to distribution, keep every device accountable.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
          A lightweight operations hub for volunteer repair programs: log donated
          hardware at intake, coordinate repairs and parts, then record when
          devices reach neighbors who need them.
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Intake",
              body: "Capture donor details, condition, and serials in one place.",
            },
            {
              title: "Repair",
              body: "Assign volunteers, add notes, and track parts and costs.",
            },
            {
              title: "Impact",
              body: "Log distributions and see readiness at a glance.",
            },
          ].map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h2 className="font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{item.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/login"
            className="inline-flex rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Sign in to dashboard
          </Link>
          <span className="self-center text-sm text-slate-500">
            For authorized nonprofit &amp; volunteer staff
          </span>
        </div>
      </main>
      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        Tech n Rescue · nonprofit device repair workflow
      </footer>
    </div>
  );
}
