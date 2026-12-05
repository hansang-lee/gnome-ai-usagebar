import system from 'system';
import {placeholders, geminiPeakUsage} from '../../../../lib/vendors/gemini/parser.js';
import {describe, it, assertEqual, summary} from '../../../_assert.js';

const now = new Date('2026-10-22T14:00:00Z');
const weekly = {utilizationPct: 27.5, resetsAt: new Date('2026-10-29T13:41:33Z')};

describe('Gemini weekly-only quota', () => {
    it('uses the real weekly quota for the default panel placeholders', () => {
        const values = placeholders({weekly}, now);
        assertEqual(values.get('session_pct'), '72.50');
        assertEqual(values.get('session_reset'), values.get('weekly_reset'));
        assertEqual(values.get('session_pace'), values.get('weekly_pace'));
        assertEqual(values.get('daily_pct'), '—');
    });

    it('does not invent a quota when windows are absent', () => {
        const values = placeholders({}, now);
        assertEqual(values.get('session_pct'), '—');
        assertEqual(values.get('weekly_reset'), '—');
    });

    it('keeps a real session window when it is available', () => {
        const session = {utilizationPct: 90, resetsAt: new Date('2026-10-22T16:00:00Z')};
        const values = placeholders({session, weekly}, now);
        assertEqual(values.get('session_pct'), '10.00');
        assertEqual(geminiPeakUsage({session, weekly}).resetsAt, session.resetsAt);
    });

    it('reports the reset of the most used window for notifications', () => {
        assertEqual(geminiPeakUsage({weekly}).resetsAt, weekly.resetsAt);
    });
});

system.exit(summary());
