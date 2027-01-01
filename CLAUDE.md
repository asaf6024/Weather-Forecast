# CLAUDE.md

React 17 weather app (Create React App, Redux + thunk, React Router 5). Weather and city search come from Open-Meteo; no API key or `.env` is needed.

## Run, build, test

```sh
npm ci
npm start                            # http://localhost:3000
CI=true npm test -- --watchAll=false # all tests, once
CI=true npm run build                # must pass: CI=true turns ESLint warnings into errors
```

## Layout

- `src/api/openMeteo.js`: the only place that knows Open-Meteo's URLs and response shapes
- `src/utilis/` (existing spelling, keep it): `weatherCodes.js` (WMO code to label and icon), `favorites.js` (storage, backward compatibility, formatting), `cities.js` (default and geolocation city)
- `src/redux/`: `weather`, `location` (search), `favorites`, `degrees`
- `src/pages/`: `Home` owns the selected `city`; `Favorites`

## Conventions

- A city is `{ id, name, country, countryCode, latitude, longitude }`; ids are `om:<geocoding id>` or `geo:<lat>,<lon>`.
- Temperatures are stored and passed around in Celsius. Convert only when rendering (`formatDegrees`).
- Async thunks carry a `requestId`; reducers ignore responses that are not the latest.
- Request failures become state and are shown with `ErrorMessage` (`role="alert"`). Never only `console.log`.
- UI text is in English.
- Favorites in `localStorage` (`favoritesStorage`) may come from the old AccuWeather version: no coordinates, `ID` possibly `null`, `Degrees` a string that may be empty. Do not filter such entries out, and do not rename the stored fields.
- Tests sit next to the code. Write the failing test first.
- `package.json` must declare every package that is imported directly.

## Lessons learned (AccuWeather to Open-Meteo, 2027-01)

- `npm install pkg@range` can upgrade an already-locked transitive package. To declare one without upgrading, edit `package.json` and the lock's root entry, then verify with `npm ci`.
- Unit tests with mocked search results missed that Open-Meteo has no "Tel Aviv Port" (it is "Nemal Tel Aviv"). Check real provider data for the names the app depends on.
- Read the old write paths before deciding which stored data is "broken": the old app saved its default favorite with `ID: null`.
- `location.state` survives reload and Back, so an action triggered by it must be safe to run twice.
- Open-Meteo has no reverse geocoding and no per-day web page.
- `api.open-meteo.com` can be unreachable for minutes at a time while geocoding still works. For a repeatable browser check, mock the forecast host.
- Remote icon URLs rot: most of the previous ones returned 404.
- Open-Meteo's free tier is for non-commercial use only, and its CC BY 4.0 licence requires the credit in the footer.
