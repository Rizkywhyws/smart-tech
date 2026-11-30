import { useEffect, useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import {
    BookOpen,
    CalendarCheck,
    ClipboardCheck,
    Clock,
    Info,
    MapPin,
    Search,
    Users,
    X,
} from "lucide-react";
import TeacherLayout from "../../Components/TeacherLayout";
import { CARD, CardHeader, Chip, Stat, Tabs } from "../../Components/StudentUI";
import { DAYS, duration, greeting, toMin, useNow } from "../../lib/Student";
import {
    CLASSES,
    GRADING_QUEUE,
    TEACH_SCHEDULE,
    findNextSession,
} from "../../lib/Teacher";


function Toast({ message, onClose }) {
    useEffect(() => {
        if (!message) return;
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-outline-variant bg-surface-low px-4 py-3 text-sm text-on-surface shadow-xl"
        >
            <Info
                size={17}
                aria-hidden="true"
                className="flex-none text-primary"
            />
            <span className="flex-1">{message}</span>
            <button
                type="button"
                onClick={onClose}
                aria-label="Tutup notifikasi"
                className="cursor-pointer text-on-surface-variant hover:text-on-surface"
            >
                <X size={16} aria-hidden="true" />
            </button>
        </div>
    );
}

function NextSession({ now, onStart }) {
    const next = findNextSession(now);

    if (!next) {
        return (
            <section className="flex flex-col justify-center rounded-3xl bg-linear-to-br from-brand-from to-brand-to p-8 text-white lg:col-span-7">
                <p className="font-display text-2xl font-extrabold">
                    Belum ada jadwal mengajar
                </p>
            </section>
        );
    }

    const { session, offset, day, nowMin, ongoing, following } = next;
    const start = toMin(session.start);
    const end = toMin(session.end);
    const cls = CLASSES.find((c) => c.name === session.className);

    const label = ongoing
        ? "Sedang berlangsung"
        : offset === 0
          ? "Sesi berikutnya · hari ini"
          : offset === 1
            ? "Sesi pertama · besok"
            : `Sesi pertama · ${DAYS[day]}`;

    const progress = ongoing
        ? Math.min(100, Math.round(((nowMin - start) / (end - start)) * 100))
        : 0;

    return (
        <section
            aria-label="Sesi mengajar berikutnya"
            className="relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-[radial-gradient(70%_80%_at_100%_0%,rgba(125,211,252,0.4),transparent_70%),linear-gradient(135deg,#1d4ed8,#0369a1)] p-7 text-white shadow-xl shadow-brand-from/20 sm:p-8 lg:col-span-7"
        >
            <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                    {ongoing && (
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                    )}
                    {label}
                </p>

                <p className="mt-4 font-display text-3xl font-extrabold leading-tight text-balance sm:text-4xl">
                    {session.subject} · {session.className}
                </p>

                {cls && (
                    <p className="mt-2 text-[15px] text-white/90">
                        {cls.students} siswa · Bab {cls.done} dari {cls.total}
                    </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock size={15} aria-hidden="true" />
                        {session.start} – {session.end}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} aria-hidden="true" />
                        {session.room}
                    </span>
                </div>
            </div>

            <div>
                {ongoing ? (
                    <>
                        <div className="flex items-center justify-between text-xs text-white/85">
                            <span>Berakhir pukul {session.end}</span>
                            <span className="tabular-nums">{progress}%</span>
                        </div>

                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25">
                            <div
                                className="h-full rounded-full bg-white transition-[width] duration-700"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </>
                ) : (
                    offset === 0 && (
                        <p className="text-sm font-semibold text-white">
                            Dimulai dalam {duration(start - nowMin)}
                        </p>
                    )
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={onStart}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-white/90"
                    >
                        <CalendarCheck size={16} aria-hidden="true" />
                        Mulai kelas dan presensi
                    </button>

                    {following && (
                        <p className="text-xs text-white/85">
                            Setelah itu:{" "}
                            <span className="font-semibold text-white">
                                {following.className}
                            </span>{" "}
                            · {following.start}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}

function TodayTeaching({ now }) {
    const today = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const sessions = TEACH_SCHEDULE[today] ?? [];

    return (
        <section
            aria-label="Jadwal mengajar hari ini"
            className={`${CARD} h-full p-6 lg:col-span-7`}
        >
            <CardHeader
                title="Jadwal Mengajar Hari Ini"
                description={`${DAYS[today]} · ${sessions.length} sesi`}
            />

            {sessions.length === 0 ? (
                <p className="mt-5 rounded-2xl bg-surface p-5 text-center text-sm text-on-surface-variant">
                    Tidak ada jadwal mengajar hari ini.
                </p>
            ) : (
                <ul className="mt-5 flex flex-col gap-2.5">
                    {sessions.map((s) => {
                        const live =
                            nowMin >= toMin(s.start) && nowMin < toMin(s.end);
                        const done = nowMin >= toMin(s.end);

                        return (
                            <li
                                key={`${s.start}-${s.className}`}
                                className={`flex items-center gap-4 rounded-2xl border p-3 ${
                                    live
                                        ? "border-primary/40 bg-secondary-container"
                                        : "border-outline-variant bg-surface"
                                } ${done ? "opacity-55" : ""}`}
                            >
                                <span className="w-24 flex-none text-xs font-bold tabular-nums text-primary">
                                    {s.start} – {s.end}
                                </span>

                                <div className="min-w-0 flex-1 leading-snug">
                                    <p className="truncate text-sm font-semibold text-on-surface">
                                        {s.subject} · {s.className}
                                    </p>
                                    <p className="truncate text-xs text-on-surface-variant">
                                        {s.room}
                                    </p>
                                </div>

                                {live && (
                                    <span className="flex-none rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                                        Berlangsung
                                    </span>
                                )}

                                {done && (
                                    <span className="flex-none text-[10px] font-bold uppercase tracking-wide text-on-surface-variant">
                                        Selesai
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

function GradingQueue({ onAction }) {
    return (
        <section
            aria-label="Antrean penilaian"
            className={`${CARD} h-full p-6 lg:col-span-5`}
        >
            <CardHeader
                title="Antrean Penilaian"
                description="Pengumpulan yang menunggu nilai"
            />

            <ul className="mt-5 flex flex-col gap-3">
                {GRADING_QUEUE.map((g) => {
                    const waiting = g.submitted - g.graded;
                    const pct = Math.round((g.graded / g.submitted) * 100);

                    return (
                        <li
                            key={g.title}
                            className="rounded-2xl border border-outline-variant bg-surface p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 leading-snug">
                                    <p className="text-xs font-semibold text-on-surface-variant">
                                        {g.className} · {g.submitted} dari{" "}
                                        {g.total} terkumpul
                                    </p>
                                    <p className="mt-1.5 text-sm font-semibold text-on-surface">
                                        {g.title}
                                    </p>
                                </div>

                                <span
                                    className={`flex-none rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                        waiting > 0
                                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                            : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                                    }`}
                                >
                                    {waiting > 0
                                        ? `${waiting} menunggu`
                                        : "Selesai"}
                                </span>
                            </div>

                            <div className="mt-3">
                                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                                    <span>
                                        Dinilai {g.graded} dari {g.submitted}
                                    </span>
                                    <span className="font-semibold tabular-nums">
                                        {pct}%
                                    </span>
                                </div>

                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-high">
                                    <div
                                        className="h-full rounded-full bg-linear-to-r from-brand-from to-brand-sky"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </div>

                            {waiting > 0 && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        onAction("Daftar pengumpulan")
                                    }
                                    className="mt-3 cursor-pointer text-xs font-semibold text-primary hover:underline"
                                >
                                    Nilai sekarang
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function ClassesSection({ now, onAction }) {
    const [filter, setFilter] = useState("all");
    const [q, setQ] = useState("");
    const today = now.getDay();

    const rows = useMemo(() => {
        const term = q.trim().toLowerCase();

        return CLASSES.filter(
            (c) =>
                (filter === "all" || c.days.includes(today)) &&
                (!term ||
                    `${c.name} ${c.subject}`.toLowerCase().includes(term)),
        );
    }, [filter, q, today]);

    return (
        <section aria-label="Kelas diampu" className={`${CARD} p-6`}>
            <CardHeader
                title="Kelas yang Diampu"
                description={`${CLASSES.length} kelas semester ini`}
                action={
                    <Tabs
                        label="Filter kelas"
                        value={filter}
                        onChange={setFilter}
                        items={[
                            { key: "all", text: "Semua" },
                            { key: "today", text: "Hari ini" },
                        ]}
                    />
                }
            />

            <label className="relative mt-5 block sm:max-w-sm">
                <span className="sr-only">Cari kelas</span>

                <Search
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline"
                />

                <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari kelas atau mata pelajaran"
                    className="w-full rounded-xl border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
            </label>

            {rows.length === 0 ? (
                <p className="py-12 text-center text-sm text-on-surface-variant">
                    Tidak ada kelas yang cocok.
                </p>
            ) : (
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {rows.map((c) => {
                        const pct = Math.round((c.done / c.total) * 100);

                        return (
                            <li
                                key={c.name}
                                className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface p-4 transition-colors hover:border-primary"
                            >
                                <div className="flex items-start gap-3">
                                    <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-linear-to-br from-brand-from to-brand-to text-xs font-extrabold text-white">
                                        {c.name
                                            .replace(/[^A-Z0-9]/g, "")
                                            .slice(0, 4)}
                                    </span>

                                    <div className="min-w-0 leading-snug">
                                        <p className="text-sm font-bold text-on-surface">
                                            {c.name}
                                        </p>
                                        <p className="truncate text-xs text-on-surface-variant">
                                            {c.subject} · {c.students} siswa
                                        </p>
                                    </div>

                                    {c.days.includes(today) && (
                                        <span className="ml-auto flex-none rounded-full bg-brand-sky/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tertiary">
                                            Hari ini
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between text-xs text-on-surface-variant">
                                        <span>
                                            Bab {c.done} dari {c.total}
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            {pct}%
                                        </span>
                                    </div>

                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-high">
                                        <div
                                            className="h-full rounded-full bg-linear-to-r from-brand-from to-brand-sky"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs text-on-surface-variant">
                                        Kehadiran rata-rata{" "}
                                        <span className="font-semibold tabular-nums text-on-surface">
                                            {c.attendance}%
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-4 border-t border-outline-variant pt-3 text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onAction(`Kelola materi ${c.name}`)
                                        }
                                        className="cursor-pointer text-primary hover:underline"
                                    >
                                        Kelola materi
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onAction(`Presensi ${c.name}`)
                                        }
                                        className="cursor-pointer text-on-surface-variant hover:text-primary"
                                    >
                                        Presensi
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export default function TeacherDashboard({ user = {} }) {
    const now = useNow();
    const [toast, setToast] = useState("");

    const comingSoon = (what) => setToast(`${what}: fitur ini belum tersedia.`);

    const firstName = user.name?.split(" ")[0];
    const todayCount = (TEACH_SCHEDULE[now.getDay()] ?? []).length;
    const waiting = GRADING_QUEUE.reduce(
        (sum, g) => sum + (g.submitted - g.graded),
        0,
    );
    const avgAttendance = Math.round(
        CLASSES.reduce((sum, c) => sum + c.attendance, 0) / CLASSES.length,
    );

    return (
        <>
            <Head title="Beranda Pengajar: SmartTech" />

            <TeacherLayout title="Beranda">
                <div className="flex flex-col gap-8">
                    <header className="flex flex-col gap-4 motion-safe:animate-rise">
                        <div>
                            <p className="font-display text-2xl font-extrabold leading-tight text-on-surface sm:text-3xl">
                                {greeting(now.getHours())}
                                {firstName ? `, ${firstName}` : ""}
                            </p>

                            <p className="mt-1 text-[15px] text-on-surface-variant">
                                Ini ringkasan kegiatan mengajarmu hari ini.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Chip icon={Users}>
                                {CLASSES.length} kelas diampu
                            </Chip>
                        </div>

                        <div className="flex items-start gap-3 rounded-2xl border border-outline-variant bg-surface-low px-4 py-3 text-[13px] leading-relaxed text-on-surface-variant">
                            <Info
                                size={17}
                                aria-hidden="true"
                                className="mt-0.5 flex-none text-primary"
                            />

                            <p>
                                <span className="font-semibold text-on-surface">
                                    Data contoh.
                                </span>{" "}
                                Kelas, jadwal, antrean penilaian, dan presensi
                                masih berupa tampilan awal. Nama berasal dari
                                akunmu.
                            </p>
                        </div>
                    </header>

                    <div className="grid gap-6 lg:grid-cols-12">
                        <NextSession
                            now={now}
                            onStart={() =>
                                comingSoon("Mulai kelas dan presensi")
                            }
                        />

                        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                            <Stat
                                icon={BookOpen}
                                label="Kelas Diampu"
                                value={CLASSES.length}
                                hint="semester ini"
                            />
                            <Stat
                                icon={Clock}
                                label="Sesi Mengajar"
                                value={todayCount}
                                hint="hari ini"
                            />
                            <Stat
                                icon={ClipboardCheck}
                                label="Perlu Dinilai"
                                value={waiting}
                                hint="pengumpulan tugas"
                            />
                            <Stat
                                icon={CalendarCheck}
                                label="Kehadiran"
                                value={avgAttendance}
                                suffix="%"
                                hint="rata-rata kelas"
                            />
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-12">
                        <TodayTeaching now={now} />
                        <GradingQueue onAction={comingSoon} />
                    </div>

                    <ClassesSection now={now} onAction={comingSoon} />
                </div>
            </TeacherLayout>

            <Toast message={toast} onClose={() => setToast("")} />
        </>
    );
}
