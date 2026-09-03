import localTracksData from '../data/tracksData.json';
import localGenresData from '../data/genresData.json';

export const mockTracks = localTracksData;
export const mockGenres = localGenresData;

export const mockAlbums = [
  { title: 'Take Care of You', artist: 'Adina Thembi', img: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300' },
  { title: 'Risk It All', artist: 'Alex Brown', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=300' },
  { title: 'The Weekend', artist: 'Starboy', img: 'https://images.unsplash.com/photo-1493225457124-a1a2a5f5f9af?auto=format&fit=crop&q=80&w=300' },
  { title: 'Girl Band', artist: 'Bonum Vol', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=300' },
  { title: 'The Ophelia', artist: 'Composed Excels', img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=300' },
];

export const mockArtists = [
  { name: 'Linkin Park', type: 'Artist', songs: '241 songs', followers: '105M Followers', img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=150' },
  { name: 'The weeknd', type: 'Artist', songs: '147 songs', followers: '100M Followers', img: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150' },
  { name: 'Greyhounds', type: 'Artist', songs: '412 songs', followers: '50M Followers', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' },
  { name: 'Tesco Disco', type: 'Artist', songs: '29 songs', followers: '1M Followers', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150' },
];

export const mockTrending = [
  { title: 'Lo-Fi Chill', desc: 'Relaxing beats for late night coding.', color: 'from-space-glow to-blue-900', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600', size: 'col-span-2 row-span-2' },
  { title: 'Synthwave Night', desc: 'Retrowave and outrun essentials.', color: 'from-space-accent to-purple-900', img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600', size: 'col-span-1 row-span-1' },
  { title: 'Deep Space', desc: 'Ambient and drone textures.', color: 'from-blue-500 to-indigo-900', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=600', size: 'col-span-1 row-span-1' },
  { title: 'Hyperpop', desc: 'Glitchy, high-energy pop.', color: 'from-cyan-400 to-purple-600', img: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=600', size: 'col-span-2 row-span-1' },
];

