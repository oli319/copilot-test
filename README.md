# The Private Collection

A fictional, phone-friendly art collection catalogue built with HTML, CSS, and JavaScript. Artwork records live in `artworks.json`; the collection, artwork details, and overview all use that same data.

To run it locally, serve this directory over HTTP (the browser needs to fetch the JSON file):

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Search and filters can be combined; use the navigation to visit the collection and overview. Fair and Poor works are listed as needing conservation.

This is a static demonstration, not an access-controlled application. Do not publish sensitive collection or insurance information without adding appropriate authentication and hosting protections.