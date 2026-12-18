import { describe, it, expect } from 'vitest';
import {
  parsePumpScheduleResponse,
  buildPumpScheduleWriteCmd,
  buildPumpScheduleReadCmd,
  normalizeScheduleTime,
  normalizeScheduleTz,
} from './commands';

describe('PMPSCHD (fueling shifts)', () => {
  it('parses the real device response', () => {
    expect(parsePumpScheduleResponse('$PMPSCHD1;0;+0;00:00;00:00;127\r\n')).toEqual({
      index: 1,
      params: { enabled: false, timeZone: '+0', startTime: '00:00', stopTime: '00:00', weekdays: 127 },
    });
  });

  it('parses shift 2 with values', () => {
    const r = parsePumpScheduleResponse('$PMPSCHD2;1;-5;08:30;20:00;62');
    expect(r?.index).toBe(2);
    expect(r?.params).toEqual({ enabled: true, timeZone: '-5', startTime: '08:30', stopTime: '20:00', weekdays: 62 });
  });

  it('rejects error and malformed responses', () => {
    expect(parsePumpScheduleResponse('$PMPSCHD1;CE')).toBeNull();
    expect(parsePumpScheduleResponse('$PUMPSEC;1;2;3;4;5')).toBeNull();
  });

  it('builds GET and SET commands', () => {
    expect(buildPumpScheduleReadCmd('1234', 1)).toBe('$1234;PMPSCHD1;GET');
    expect(buildPumpScheduleWriteCmd('1234', 2, {
      enabled: true, timeZone: '3', startTime: '8:00', stopTime: '2000', weekdays: 0b0111110,
    })).toBe('$1234;PMPSCHD2;SET;1;+3;08:00;20:00;62');
  });

  it('normalizes time and time zone', () => {
    expect(normalizeScheduleTime('7:5')).toBe('07:05');
    expect(normalizeScheduleTime('24:00')).toBeNull();
    expect(normalizeScheduleTime('12:60')).toBeNull();
    expect(normalizeScheduleTime('ab')).toBeNull();
    expect(normalizeScheduleTz('0')).toBe('+0');
    expect(normalizeScheduleTz('-05')).toBe('-5');
  });
});
