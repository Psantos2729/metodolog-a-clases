import { describe, expect, it } from 'vitest';
import { buildIcs, cleanTitle, courseName, parseIcs } from './ics';

const SAMPLE = `BEGIN:VCALENDAR\r
METHOD:PUBLISH\r
VERSION:2.0\r
BEGIN:VEVENT\r
UID:1042@campus.ejemplo.edu\r
SUMMARY:Entrega: Ensayo Final\r
DESCRIPTION:Subir el documento en formato PDF antes de la medianoche.\\n\\nCurso: Historia Contemporánea\r
DTSTART:20261220T235900Z\r
CATEGORIES:HIST-101\r
END:VEVENT\r
BEGIN:VEVENT\r
UID:7@x\r
SUMMARY:Quiz 3 de física is due con un título muy largo que Moodle parte en dos lín\r
 eas\r
DTSTART;VALUE=DATE:20261222\r
END:VEVENT\r
END:VCALENDAR`;

describe('ics de Moodle', () => {
  it('lee el ejemplo de Moodle de Paolo', () => {
    const [e] = parseIcs(SAMPLE);
    expect(e).toMatchObject({ uid: '1042@campus.ejemplo.edu', category: 'HIST-101' });
    expect(e.start?.toISOString()).toBe('2026-12-20T23:59:00.000Z');
    expect(cleanTitle(e.summary)).toBe('Ensayo Final');
    expect(courseName(e)).toBe('Historia Contemporánea');
  });

  it('desdobla líneas y lee fechas de día completo', () => {
    const e = parseIcs(SAMPLE)[1];
    expect(e.summary.endsWith('dos líneas')).toBe(true);
    expect(e.start).toEqual(new Date(2026, 11, 22, 23, 59));
    expect(cleanTitle('Tarea 2 is due')).toBe('Tarea 2');
  });

  it('escribe un .ics que se vuelve a leer igual', () => {
    const due = new Date('2026-12-20T23:59:00Z');
    const ics = buildIcs([{ uid: 'a@metodologia', title: 'Física: Informe; parte 1, final', due }]);
    expect(ics).toContain('TRIGGER:-PT18H');
    const [back] = parseIcs(ics);
    expect(back).toMatchObject({ uid: 'a@metodologia', summary: 'Física: Informe; parte 1, final', start: due });
  });
});
