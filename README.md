# Islet website

The page for Islet, a Dynamic Island for the Mac. The free demo is in this repository's
[releases](https://github.com/Dizzle-code/Islet-Website/releases); the app's source code is not public.
Plain HTML, CSS and JavaScript: no framework, no build step, no tracking, no cookies.

```sh
python3 -m http.server 8737 --bind 127.0.0.1   # then open http://localhost:8737
```

- `index.html`: all texts, the symbols and the landscape
- `privacy.html`: the privacy policy
- `style.css`: light and dark mode, the island's look and springs
- `island.js`: the island, the add-on pictures and the scenes of the day, with made-up data. The island
  stays in place while the words of each scene scroll past, then moves into the menu bar. With Reduce
  Motion every scene shows one still picture.
- `download.js`: asks GitHub for this repository's latest release and points the buttons at its ZIP file.
  New releases need no change here, as long as they contain one `.zip` file. The answer is kept in
  `sessionStorage` for ten minutes, because GitHub allows only 60 requests per hour and address.
- `assets`: the app icon, exported from `Support/Islet.icns` in the app's repository

After a change to a script or the styles, raise the `?v=` number in `index.html` and `privacy.html`. Otherwise
browsers combine the new page with old files for up to ten minutes.
