import { describeWeather } from './weatherCodes';

test.each([
    ['clear-day', [0, 1]],
    ['partly-cloudy-day', [2]],
    ['cloudy', [3]],
    ['fog', [45, 48]],
    ['drizzle', [51, 53, 55]],
    ['sleet', [56, 57, 66, 67]],
    ['rain', [61, 63, 65, 80, 81, 82]],
    ['snow', [71, 73, 75, 77, 85, 86]],
    ['thunderstorms', [95, 97]],
    ['thunderstorms-rain', [96, 99]],
])('maps codes to the %s icon', (icon, codes) => {
    codes.forEach(code => {
        expect(describeWeather(code).icon.endsWith(`/fill/${icon}.svg`)).toBe(true);
        expect(describeWeather(code).label).not.toBe('Unknown');
    });
});

test('code 0 is a real code, not a missing value', () => {
    expect(describeWeather(0).label).toBe('Clear sky');
});

test.each([1234, undefined])('falls back for unknown code %s', code => {
    expect(describeWeather(code).label).toBe('Unknown');
    expect(describeWeather(code).icon.endsWith('/cloudy.svg')).toBe(true);
});
