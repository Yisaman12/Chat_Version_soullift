# Soul Lift cinematic homepage update

This update is based on the saved `soul-lift-separated-routes` React/Vite project.

## Updated / added files

- `client/src/pages/Home.jsx` — updated homepage composition; existing navigation links, members, booking form and admin route remain in place.
- `client/src/components/Hero.jsx` — standalone cinematic hero with rotating event words, interactive animated equalizer bars, and existing booking/gallery/member navigation targets.
- `client/src/components/SignatureMoments.jsx` — new editorial feature section populated from existing gallery entries.
- `client/src/components/Gallery.jsx` — retains category filters and lightbox, adds horizontal scroll rail and arrow controls.
- `client/src/styles.css` — appended Soul Lift dark-brown cinematic styles; existing admin/calendar/booking styles are retained.

## Run locally

```bash
cd client
npm install
npm run dev
```

## Important content note

The signature cards reuse the current items in `client/src/gallery.js`. Replace the sample SVG images in `client/public/gallery/` and any placeholder gallery media with real Soul Lift performance photographs/videos when ready. No new real band performance image has been inserted into the hero.

## Configuration

Edit `client/src/config.js` for the band name, tagline, services and contact details. Add or update gallery entries in `client/src/gallery.js`.
