// Photos of Jharkhand shown on the home page (files in public/photos). Captions can be edited here.
// A photo is shown only if its file exists, so a missing upload never leaves an empty box.
import { existsSync } from "node:fs";
import path from "node:path";

export const GALLERY = [
  { src: "/photos/sunset-falls.jpg", hi: "झरनों और जंगलों की धरती", en: "Land of waterfalls and forests", wide: true },
  { src: "/photos/birsa-statue.jpg", hi: "धरती आबा भगवान बिरसा मुंडा", en: "Bhagwan Birsa Munda", tall: true },
  { src: "/photos/forest-falls.jpg", hi: "वर्षा वन का झरना", en: "Monsoon forest falls", tall: true },
  { src: "/photos/waterfall-gorge.jpg", hi: "चट्टानों के बीच झरना", en: "Waterfall in the rocks" },
  { src: "/photos/baharagora.jpg", hi: "बहरागोड़ा", en: "Baharagora" },
  { src: "/photos/garden.jpg", hi: "जुबली पार्क, साकची", en: "Jubilee Park, Sakchi", long: true },
];

export const hasPhoto = (src) => existsSync(path.join(process.cwd(), "public", src));
export const availablePhotos = () => GALLERY.filter((g) => hasPhoto(g.src));
