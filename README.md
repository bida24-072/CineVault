CineVault

A lightweight, single-file movie and series streaming interface built for static hosting on GitHub Pages. It combines a dark, minimal cinema UI with official YouTube trailer embeds, playable public-domain and open-source MP4 films, and a local browser-based watchlist.

Features

Single-File Architecture: Everything (HTML, Tailwind CDN, styles, catalog data, and JavaScript) lives inside index.html with no build step required.

Featured Hero Banner: Highlights a featured film with metadata and an embedded official YouTube trailer.

Curated Catalog:

Movies & Series: Real titles with ratings, synopses, cast/director info, official YouTube trailer modals, and Where to Watch links.

Free Full-Length Classics: Direct HTML5 MP4 playback for public-domain and open-source films (Tears of Steel, Night of the Living Dead, Sintel, Big Buck Bunny, Elephants Dream).

Live Search & Filtering: Filter by Movies, Series, Free Classics, Watchlist, or search instantly by title, director, cast, or synopsis.

Persistent Watchlist: Save and remove titles using localStorage so your list stays intact between visits.

Custom URL Library: Use the + Add URL modal to paste your own direct MP4 or YouTube links and store them locally in your browser.

Responsive Design: Adapts cleanly across desktop, tablet, and mobile viewports with keyboard support (Esc closes modals).

Getting Started

Local Usage

Download or clone this repository and open index.html directly in any modern web browser.

Deploying to GitHub Pages

Create a new repository on GitHub.

Upload or paste index.html (and this README.md) into the root of the repository.

Navigate to Settings → Pages.

Under Build and deployment, select Deploy from a branch, choose main (root), and click Save.

Your site will be live at https://<your-username>.github.io/<repo-name>/.

Customization

All catalog entries are stored in the CATALOG array inside the <script> tag of index.html. To add a new item, append an object following this structure:

{
  id: 'unique-id',
  section: 'movies', // 'movies' | 'series' | 'classics'
  type: 'Movie',
  title: 'Film Title',
  year: 2024,
  runtime: '120 min',
  rating: '8.0 / 10',
  director: 'Director Name',
  cast: 'Actor One, Actor Two',
  synopsis: 'Brief plot summary.',
  mediaType: 'youtube', // 'youtube' or 'mp4'
  youtubeId: 'YOUTUBE_VIDEO_ID', // use mp4Url for direct MP4 streams
  posterTone: '#161618',
  posterAccent: '#a1a1aa'
}


Notes & Storage

Watchlist items and custom URLs are saved locally in your browser (localStorage keys: cinevault_watchlist_v2 and cinevault_custom_v2).

Clearing your browser data will reset your saved watchlist and custom links.

No copyrighted video files are hosted in this repository; mainstream titles use official YouTube trailer embeds and external links to legal streaming platforms.

License

This project is open for personal and educational use. Individual films and trailers remain the property of their respective creators and rights holders.
