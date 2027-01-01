# Open-Meteo Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** להחליף את AccuWeather ב-Open-Meteo בלי לאבד יכולות קיימות.

**Architecture:** שכבת API אחת (`src/api/openMeteo.js`) שמחזירה מבנים פנימיים, כך שרכיבים לא מכירים את צורת התשובה של הספק. טמפרטורות נשמרות תמיד ב-Celsius ומומרות רק בתצוגה. `Home` מחזיק אובייקט `city` יחיד, ו-Redux מחזיק `data / loading / error`.

**Tech Stack:** React 17, Redux + thunk, React Router 5, axios 0.21, Jest (react-scripts 5).

**Spec:** הבקשה בצ'אט, 2027-01-01 (Scope 1–7).

## Global Constraints
- עבודה רק בענף `feat/open-meteo-migration`. בסוף push ופתיחת PR, בלי merge.
- בלי עיצוב מחדש ובלי שדרוג ספריות. בלי מפתח API.
- טקסטים בממשק באנגלית, כמו היום.
- `CI=true npm run build` עובר בסוף.

## החלטות לאישור
1. **מיקום דפדפן:** ל-Open-Meteo אין reverse geocoding, ולכן הכותרת תהיה `My Location`. אם המשתמש מסרב לשתף מיקום, נשארים בתל אביב.
2. **"Read More" ולחיצה על כרטיס יום:** ל-Open-Meteo אין דף לכל יום, ולכן שניהם יוסרו.
3. **אייקונים:** 7 מתוך 8 כתובות האייקונים הקיימות מחזירות 404. עוברים ל-`https://bmcdn.nl/assets/weather-icons/v2.0/fill/<name>.svg` (אותה סדרה, נבדק שמחזיר 200), כולל `fog`, `drizzle`, `sleet`, `snow` שלא היו קודם.
4. **מועדפים ישנים:** מוצגים כפי שנשמרו (בלי אייקון). בלחיצה מחפשים את העיר לפי שם ומדינה ומשדרגים את הרשומה. אם לא נמצאה, מוצגת הודעה והרשומה נשארת וניתנת למחיקה.
5. **ייחוס:** רישיון CC BY 4.0 מחייב קרדיט, ולכן תתווסף שורה ב-Footer.
6. **שימוש:** המסלול החינמי של Open-Meteo מיועד לשימוש לא מסחרי בלבד.

## Review Focus
1. מיקום הדפדפן מגיע אחרי שהמשתמש כבר בחר עיר: הבחירה של המשתמש נשארת. (Task 4)
2. תשובה ישנה (חיפוש או מזג אוויר) מגיעה אחרי חדשה: מתעלמים ממנה. (Task 4)
3. `localStorage` פגום או רשומה ישנה עם `Degrees` ריק: אין קריסה. (Task 3)
4. אין רשת, 429, או 200 בלי `current`/`daily`: הודעת שגיאה ולא spinner אינסופי. (Tasks 2, 4)
5. ערך `0` (טמפרטורה או קוד מזג אוויר) מוצג כרגיל ולא נחשב "חסר". (Tasks 1, 3)

---

### Task 1: תלויות ומיפוי קודי WMO

**Files:** Modify `package.json`, `package-lock.json`. Create `src/utilis/weatherCodes.js`, `src/utilis/weatherCodes.test.js`.

**Produces:** `describeWeather(code: number): { label: string, icon: string /* full URL */ }`

| קודים | אייקון |
|---|---|
| 0, 1 | `clear-day` |
| 2 | `partly-cloudy-day` |
| 3 | `cloudy` |
| 45, 48 | `fog` |
| 51, 53, 55 | `drizzle` |
| 56, 57, 66, 67 | `sleet` |
| 61, 63, 65, 80, 81, 82 | `rain` |
| 71, 73, 75, 77, 85, 86 | `snow` |
| 95, 97 | `thunderstorms` |
| 96, 99 | `thunderstorms-rain` |

התוויות הן התיאורים הרשמיים מ-https://open-meteo.com/en/docs (למשל 0 = `Clear sky`, 3 = `Overcast`).

- [ ] הוספה ל-`dependencies` בגרסאות שכבר ב-lock: `redux@^4.1.1`, `redux-thunk@^2.3.0`, `bootstrap-css-only@^4.4.1`, `@fortawesome/fontawesome-free@^5.15.4` (`npm install ... --ignore-scripts`).
- [ ] טסט כושל: לכל שורה בטבלה `describeWeather(code).icon` מסתיים ב-`/<icon>.svg`; `describeWeather(0).label === 'Clear sky'`; עבור `1234` ו-`undefined` מתקבל `{label: 'Unknown'}` עם אייקון `cloudy`.
- [ ] `CI=true npm test -- --watchAll=false` נכשל, מימוש, עובר.
- [ ] Commit: `feat: add WMO weather code mapping and declare missing dependencies`

### Task 2: שכבת ה-API

**Files:** Create `src/api/openMeteo.js`, `src/api/openMeteo.test.js`.

**Produces:**
- `City = { id: string, name: string, country: string, countryCode: string, latitude: number, longitude: number }`
- `searchCities(query: string): Promise<City[]>` ; `id` בפורמט `om:<id>`
- `getWeather(latitude, longitude): Promise<{ current: {temperature, code}, daily: [{date, code, min, max}] }>`
- `client` (מופע axios עם `timeout: 10000`), מיוצא לצורך טסטים.

כתובות: `https://geocoding-api.open-meteo.com/v1/search` (`name`, `count=10`, `language=en`) ו-`https://api.open-meteo.com/v1/forecast` (`current=temperature_2m,weather_code`, `daily=weather_code,temperature_2m_max,temperature_2m_min`, `forecast_days=5`, `timezone=auto`). פרמטרים עוברים דרך `params` של axios (קידוד אוטומטי).

- [ ] טסטים כושלים (`jest.spyOn(client, 'get')`): הפרמטרים שלמעלה נשלחים; תשובה בלי `results` מחזירה `[]`; שאילתה קצרה מ-2 תווים מחזירה `[]` בלי קריאה; `country`/`country_code` חסרים הופכים ל-`''`; התחזית ממופה ל-5 פריטים; תשובה בלי `current` או `daily` זורקת שגיאה; שגיאת רשת מועברת הלאה.
- [ ] מימוש והרצה עד שעובר.
- [ ] Commit: `feat: add Open-Meteo API client`

### Task 3: לוגיקת מועדפים ותאימות לאחור

**Files:** Create `src/utilis/favorites.js`, `src/utilis/favorites.test.js`. Modify `src/redux/favorites/favorites-reducer.js`, `favorites-actions.js`.

**Consumes:** `City`, `searchCities`, `describeWeather`.

**Produces:**
- `loadFavorites(): Favorite[]` ; JSON פגום או לא-מערך מחזיר `[]`, רשומות בלי `ID` או `Name` מסוננות.
- `toFavorite(city, current): Favorite` = `{ ID, Name: "name, country", CountryId, latitude, longitude, code, Current, Degrees /* Celsius number */ }`
- `isSameCity(favorite, city): boolean` ; לפי `ID`, וברשומה ישנה (בלי `latitude`) לפי `Name`.
- `resolveFavoriteCity(favorite): Promise<City|null>` ; עם קואורדינטות, בלי קריאה. אחרת חיפוש לפי החלק שלפני הפסיק והתאמה לפי `CountryId` או שם המדינה.
- `formatDegrees(celsius, unit): string` ; `'—'` לערך ריק או לא מספרי.
- `replaceFavorite(oldId, favorite)` ; פעולה `REPLACE_FAVORITE`.

- [ ] טסטים כושלים לכל הסעיפים, כולל רשומה ישנה `{ID:'215854', Name:'Tel Aviv Port, Israel', CountryId:'IL', Current:'Sunny', Degrees:'18.2'}`, `Degrees: ''`, ו-`formatDegrees(0,'Fahrenheit') === '32'`.
- [ ] מימוש; ה-reducer טוען דרך `loadFavorites`, ומקבל export בעל שם (אזהרת ESLint).
- [ ] Commit: `feat: handle favorites from both providers`

### Task 4: Redux ומסך הבית

**Files:** Modify `src/redux/weather/*`, `src/redux/location/*`, `Home.js`, `Search.js`, `Geolocation.js`, `Forecast.js`, `Day.js`. Create `src/components/ErrorMessage/ErrorMessage.js`, `src/redux/redux.test.js`.

**Consumes:** כל מה שב-Tasks 1–3.

**Produces:**
- `fetchWeather(city)` ; state `{ data, loading, error }`.
- `searchLocations(query)` ; state `{ results, error }`.
- `<ErrorMessage message />` ; `alert alert-danger`, `role="alert"`.
- `DEFAULT_CITY` = `{ id:'om:293395', name:'Tel Aviv Port', country:'Israel', countryCode:'IL', latitude:32.0991, longitude:34.77522 }`

התנהגות:
- `Home` מחזיק `city`. סדר עדיפות: מועדף שנלחץ או בחירה בחיפוש, אחר כך מיקום דפדפן, אחר כך `DEFAULT_CITY`.
- `Geolocation` מעביר `{ id:'geo:<lat 2dp>,<lon 2dp>', name:'My Location', ... }` ישירות, בלי חיפוש שם.
- `Search`: ה-debounce (500ms) יציב בין רינדורים (`useRef`), כי היום הוא נוצר מחדש בכל רינדור. ולידציית האנגלית נשארת.
- `Forecast` קורא מה-state ולא מ-`document.getElementById`.
- `Day` מקבל את `daily` כ-props.
- הודעות: `Could not load the weather. Please try again.` / `City search failed. Please try again.` / `This saved city could not be found. Please search for it again.`

- [ ] טסטים כושלים ל-thunks: הצלחה; כישלון קובע `error` ו-`loading:false`; תשובה ישנה שמגיעה אחרונה לא דורסת חדשה (לשתי הפעולות).
- [ ] מימוש ה-Redux, ואז הרכיבים.
- [ ] טסטים עוברים, `npm run build` עובר.
- [ ] Commit: `feat: switch home page to Open-Meteo`

### Task 5: מסך המועדפים, ניקוי, ובדיקה

**Files:** Modify `FavoritesList.js`, `Degrees.js`, `degrees-reducer.js`, `Footer.js`, `README.md`. Delete `src/utilis/Api.js`, `src/dist/obj/fakeApi.js`, `src/dist/obj/imagesOfWeather.js`.

- [ ] `FavoritesList`: אייקון לפי `code`, טמפרטורה דרך `formatDegrees`, ולחיצה שולחת `history.push({pathname:'/', state:{favorite}})`.
- [ ] Footer: קישור `Weather data by Open-Meteo.com` (https://open-meteo.com/), קישור לרישיון CC BY 4.0, ו-`Location data: GeoNames`.
- [ ] README: הסרת הוראות המפתח ו-AccuWeather.
- [ ] תיקון כל אזהרות ה-ESLint שנותרו. Run: `CI=true npm run build` → `Compiled successfully`.
- [ ] `CI=true npm test -- --watchAll=false` עובר.
- [ ] בדיקה בדפדפן: ברירת מחדל, חיפוש, מיקום מאושר ונדחה, הוספה והסרה של מועדף, רשומה ישנה, °C/°F, ומצב offline.
- [ ] Commit, `git push -u origin feat/open-meteo-migration`, `gh pr create --base master`. בלי merge.
