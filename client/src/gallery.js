// ✏️ ADD YOUR WORK HERE. Each item is one photo or video in the gallery.
//
// category: 'concert' | 'wedding' | 'event' | 'other'
// kind:     'image' or 'video'
// url:      for photos, put the file in client/public/gallery/ and use '/gallery/file.jpg'
//           for videos, paste the YouTube link
const gallery = [
  {
    id: 1,
    title: 'Maranatha-Our Own Album',
    category: 'concert',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=yJHPghZ1vFo&list=PLPB-OCrBXAXU',
    date: '2026-09-27',
    location: 'Addis Ababa',
    description: 'Highlights from our headline set.',
  },
  {
    id: 2,
    title: 'Dink Sitota Worship Night 2025',
    category: 'concert',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=YzGbWaEBQ14&list=PLPwhC1hrjd6bxYzzfe3qeRsbcNLxbUi2s&index=13',
    date: '2025-01-06',
    location: 'Addis Ababa',
    description: 'Reception dance set.',
  },
  {
    id: 3,
    title: 'Company Launch Party',
    category: 'event',
    kind: 'image',
    url: '/gallery/sample2.svg',
    date: '2026-05-20',
    location: 'Addis Ababa',
  },
  {
    id: 4,
    title: 'Acoustic Night',
    category: 'wedding',
    kind: 'image',
    url: '/gallery/sample3.svg',
    date: '2026-03-11',
    location: 'Bahir Dar',
  },
  {
    id: 5,
    title: 'Garden Wedding Ceremony',
    category: 'wedding',
    kind: 'image',
    url: '/gallery/sample4.svg',
    date: '2026-01-25',
    location: 'Adama',
  },
];

export default gallery;
