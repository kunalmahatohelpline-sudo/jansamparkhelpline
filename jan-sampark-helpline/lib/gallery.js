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

// Photos of Kunal Mahato sent by his team (29 Dec 2026). Shown on the About page if the file exists.
export const KUNAL_PORTRAIT = "/photos/kunal.jpg";
export const KUNAL_MOMENTS = [
  { src: "/photos/kunal-hall.jpg", hi: "जनसभा को संबोधित करते हुए", en: "Addressing a gathering", wide: true },
  { src: "/photos/kunal-meeting.jpg", hi: "ग्रामीणों के साथ बैठक", en: "Meeting with villagers" },
  { src: "/photos/kunal-elders.jpg", hi: "बुज़ुर्गों की सेवा", en: "Serving the elderly" },
  { src: "/photos/kunal-meal.jpg", hi: "साथ बैठकर भोजन", en: "Sharing a meal", wide: true },
  { src: "/photos/kunal-greeting.jpg", hi: "सबका अभिवादन", en: "Greeting the people" },
  { src: "/photos/kunal-walk.jpg", hi: "बुज़ुर्गों के साथ", en: "With elders" },
  { src: "/photos/kunal-people.jpg", hi: "लोगों के बीच", en: "Among the people", wide: true },
  { src: "/photos/kunal-listening.jpg", hi: "लोगों की बात सुनते हुए", en: "Listening to people" },
  { src: "/photos/kunal-cricket.jpg", hi: "खेल के मैदान पर", en: "On the cricket field" },
  { src: "/photos/kunal-child.jpg", hi: "बचपन", en: "Childhood" },
  { src: "/photos/kunal-smile.jpg", hi: "जमशेदपुर का अपना", en: "One of Jamshedpur's own" },
  { src: "/photos/kunal-temple.jpg", hi: "श्रीशैलम मल्लिकार्जुन मंदिर", en: "At Srisailam temple" },
  { src: "/photos/kunal-formal.jpg", hi: "समारोह में", en: "At an event" },
];
// The photo chosen in the admin panel wins; otherwise the portrait file, if present.
export const kunalPhotoSrc = (k, img) => (k.photo ? img(k.photo) : hasPhoto(KUNAL_PORTRAIT) ? KUNAL_PORTRAIT : "");
export const kunalMoments = () => KUNAL_MOMENTS.filter((m) => hasPhoto(m.src));
