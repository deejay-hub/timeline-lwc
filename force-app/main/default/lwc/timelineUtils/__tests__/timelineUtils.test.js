import { parseDateOnly, bucketRecords } from 'c/timelineUtils';

const ORIGINAL_TZ = process.env.TZ;

// Zones either side of UTC, including the extremes that used to flip a date-only record's day or half-day
const TIMEZONES = ['America/Los_Angeles', 'UTC', 'Australia/Sydney', 'Pacific/Auckland', 'Pacific/Kiritimati'];

describe('parseDateOnly', () => {
    afterEach(() => {
        process.env.TZ = ORIGINAL_TZ;
    });

    it.each(TIMEZONES)('returns local midnight on the same calendar day in %s', (timeZone) => {
        process.env.TZ = timeZone;

        const parsed = parseDateOnly('2026-12-03');

        expect(parsed.getFullYear()).toBe(2026);
        expect(parsed.getMonth()).toBe(11);
        expect(parsed.getDate()).toBe(3);
        expect(parsed.getHours()).toBe(0);
    });

    it('ignores a trailing time portion and keeps the calendar day', () => {
        process.env.TZ = 'America/Los_Angeles';
        expect(parseDateOnly('2026-12-03T00:00:00.000Z').getDate()).toBe(3);
    });

    it('falls back to the Date constructor for other formats', () => {
        expect(parseDateOnly('not a date').getTime()).toBeNaN();
        expect(parseDateOnly(new Date(2026, 0, 5).getTime()).getDate()).toBe(5);
    });
});

describe('bucketRecords', () => {
    afterEach(() => {
        process.env.TZ = ORIGINAL_TZ;
    });

    const domain = [new Date(2026, 11, 1), new Date(2026, 11, 11)];
    const totals = (cells) => ({
        am: cells.reduce((sum, c) => sum + c.am, 0),
        pm: cells.reduce((sum, c) => sum + c.pm, 0)
    });

    it('splits timed records by hour of day', () => {
        const cells = bucketRecords(
            [
                { time: new Date(2026, 11, 3, 9) },
                { time: new Date(2026, 11, 3, 12) },
                { time: new Date(2026, 11, 3, 18) }
            ],
            domain,
            10
        );

        expect(cells[2]).toEqual({ index: 2, am: 1, pm: 2 });
    });

    it.each(TIMEZONES)('counts a date-only record in both halves of its day in %s', (timeZone) => {
        process.env.TZ = timeZone;
        const day = parseDateOnly('2026-12-03');
        const localDomain = [new Date(2026, 11, 1), new Date(2026, 11, 11)];

        const cells = bucketRecords([{ time: day, isDateOnly: true }], localDomain, 10);

        expect(cells[2]).toEqual({ index: 2, am: 1, pm: 1 });
        expect(totals(cells)).toEqual({ am: 1, pm: 1 });
    });

    it('ignores records outside the domain', () => {
        const cells = bucketRecords(
            [
                { time: new Date(2026, 10, 30), isDateOnly: true },
                { time: new Date(2026, 11, 11), isDateOnly: true }
            ],
            domain,
            10
        );

        expect(totals(cells)).toEqual({ am: 0, pm: 0 });
    });

    it('puts a record on the final edge into the last column', () => {
        const cells = bucketRecords([{ time: new Date(2026, 11, 10, 20) }], domain, 10);
        expect(cells[9]).toEqual({ index: 9, am: 0, pm: 1 });
    });
});
