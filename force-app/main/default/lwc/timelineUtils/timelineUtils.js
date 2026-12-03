const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})/;

/**
 * Parses a date-only value (e.g. "2026-12-03") as midnight in the user's local timezone.
 * new Date("2026-12-03") would instead be midnight UTC, which is the previous evening in the
 * Americas, so the record would show on the wrong day. Anything that is not an ISO date falls
 * back to the Date constructor.
 */
export function parseDateOnly(value) {
    if (typeof value === 'string') {
        const match = DATE_ONLY_RE.exec(value.trim());
        if (match) {
            return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        }
    }
    return new Date(value);
}

/**
 * Counts records into heatmap cells. Each column covers an equal slice of the domain and is split
 * into a morning and an afternoon cell. A date-only record has no time of day, so it counts
 * towards both halves of its day rather than being placed by an arbitrary hour.
 */
export function bucketRecords(records, domain, numColumns) {
    const start = domain[0].getTime();
    const totalMs = domain[1].getTime() - start;
    const bucketMs = totalMs / numColumns;
    const cells = [];

    for (let i = 0; i < numColumns; i++) {
        cells.push({ index: i, am: 0, pm: 0 });
    }

    records.forEach(function (record) {
        const offset = record.time.getTime() - start;
        if (offset < 0 || offset >= totalMs) return;

        const cell = cells[Math.min(numColumns - 1, Math.floor(offset / bucketMs))];
        if (record.isDateOnly) {
            cell.am += 1;
            cell.pm += 1;
        } else if (record.time.getHours() < 12) {
            cell.am += 1;
        } else {
            cell.pm += 1;
        }
    });

    return cells;
}
