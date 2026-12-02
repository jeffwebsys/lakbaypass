import { MascotFeatureBadge, type MascotSceneKind } from './MascotFeatureBadge';

const ITEMS: {
  scene: MascotSceneKind;
  title: string;
  desc: string;
}[] = [
  {
    scene: 'classes',
    title: 'Class 1, 2 & 3 fares',
    desc: 'Instant switching for cars, SUVs, vans, buses, and heavy 3-axle trucks.',
  },
  {
    scene: 'boards',
    title: 'Official Toll Boards',
    desc: 'Origin-to-destination 2026 TRB reference matrices across all 13 expressways.',
  },
  {
    scene: 'gatetap',
    title: 'Direct map gate tap',
    desc: 'Tap any plaza dot on the Philippine map to set Entry or Exit with zero popup friction.',
  },
  {
    scene: 'saved',
    title: 'Saved routes & history',
    desc: 'Star your weekly SLEX or NLEX commutes and reload past trips in one tap.',
  },
  {
    scene: 'rfid',
    title: 'Co-pilot RFID tips',
    desc: 'Lakbay Bot flags mixed-network interchanges before you hit the wrong lane.',
  },
  {
    scene: 'offline',
    title: 'Zero account required',
    desc: 'Your saved routes, fuel preferences, and trip logs stay private in your browser.',
  },
];

export function EverydayGrid() {
  return (
    <div id="corridors" className="feature-more" data-reveal data-reveal-order="0">
      <h3>Everything a road trip actually needs</h3>
      <div className="feature-more-grid">
        {ITEMS.map((item) => (
          <div key={item.title} className="more-item">
            <div className="more-item-mascot">
              <MascotFeatureBadge scene={item.scene} size={86} />
            </div>
            <h4>{item.title}</h4>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
