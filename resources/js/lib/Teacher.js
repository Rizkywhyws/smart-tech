import { toMin } from "./Student";

const T = (start, end, subject, className, room) => ({
    start,
    end,
    subject,
    className,
    room,
});


export const CLASSES = [
    { name: "XI IPA 1", subject: "Matematika", students: 34, done: 5, total: 8, attendance: 96, days: [1, 3, 5] },
    { name: "XI IPA 2", subject: "Matematika", students: 32, done: 5, total: 8, attendance: 93, days: [1, 3] },
    { name: "XII IPA 1", subject: "Matematika", students: 30, done: 6, total: 9, attendance: 95, days: [2, 4] },
    { name: "X IPA 3", subject: "Matematika", students: 36, done: 4, total: 8, attendance: 92, days: [3, 4] },
];

export const TEACH_SCHEDULE = {
    1: [
        T("07:00", "08:30", "Matematika", "XI IPA 1", "R. 3.2"),
        T("10:30", "12:00", "Matematika", "XI IPA 2", "R. 3.3"),
    ],
    2: [T("08:30", "10:00", "Matematika", "XII IPA 1", "R. 4.1")],
    3: [
        T("07:00", "08:30", "Matematika", "XI IPA 1", "R. 3.2"),
        T("10:30", "12:00", "Matematika", "XI IPA 2", "R. 3.3"),
        T("12:30", "14:00", "Matematika", "X IPA 3", "R. 2.4"),
    ],
    4: [
        T("08:30", "10:00", "Matematika", "XII IPA 1", "R. 4.1"),
        T("10:30", "12:00", "Matematika", "X IPA 3", "R. 2.4"),
    ],
    5: [T("08:30", "10:00", "Matematika", "XI IPA 1", "R. 3.2")],
};

export const GRADING_QUEUE = [
    { className: "XI IPA 1", title: "Latihan Soal Bab 5: Fungsi Kuadrat", submitted: 30, graded: 12, total: 34 },
    { className: "XI IPA 2", title: "Ulangan Harian Bab 4", submitted: 28, graded: 22, total: 32 },
    { className: "XII IPA 1", title: "Laporan Proyek Statistika", submitted: 30, graded: 30, total: 30 },
];


export function findNextSession(now) {
    const today = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    for (let offset = 0; offset <= 7; offset++) {
        const day = (today + offset) % 7;
        const sessions = TEACH_SCHEDULE[day] ?? [];

        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];
            if (offset === 0 && nowMin >= toMin(s.end)) continue;

            return {
                session: s,
                offset,
                day,
                nowMin,
                ongoing: offset === 0 && nowMin >= toMin(s.start),
                following: sessions[i + 1] ?? null,
            };
        }
    }

    return null;
}