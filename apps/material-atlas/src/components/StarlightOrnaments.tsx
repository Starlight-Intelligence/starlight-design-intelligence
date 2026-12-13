import type { UniverseId } from '@starlight/materials/catalog';

export interface OrnamentDef {
  id: string;
  name: string;
  universe: UniverseId | 'shared';
  purpose: string;
  render: (className?: string) => React.ReactNode;
}

export function UniverseGlyph({
  universe,
  className = 'size-5',
}: {
  universe: UniverseId;
  className?: string;
}) {
  switch (universe) {
    case 'starlight':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(-24 12 12)" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'gencreator':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="1.5" />
          <path d="M9 4v16M4 9h16" />
          <circle cx="14.5" cy="14.5" r="2.2" />
        </svg>
      );
    case 'arcanea':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <polygon points="12,2.5 19.5,12 12,21.5 4.5,12" />
          <polygon points="12,6.5 16,12 12,17.5 8,12" />
          <path d="M12 2.5v4M12 17.5v4" />
        </svg>
      );
    case 'dragonhearts':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M5.5 4.5h11a2 2 0 0 1 2 2v13h-11a2 2 0 0 0-2 2V4.5Z" />
          <path d="M5.5 19.5a2 2 0 0 1 2-2h11" />
          <path d="M12 8.5l2.2 2.5L12 13.5 9.8 11 12 8.5Z" />
        </svg>
      );
    case 'frankx':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M4 18V6l8 5 8-5v12" />
          <path d="M12 11v7" />
          <path d="M4 18h16" />
        </svg>
      );
  }
}

export const STARLIGHT_ORNAMENTS: readonly OrnamentDef[] = [
  {
    id: 'orbital-prism-mark',
    name: 'Orbital prism mark',
    universe: 'starlight',
    purpose: 'Primary geometric emblem tested monochrome at 16px and 32px.',
    render: (className = 'size-6') => <UniverseGlyph universe="starlight" className={className} />,
  },
  {
    id: 'edition-folio-grid',
    name: 'Edition folio grid',
    universe: 'gencreator',
    purpose: 'Print-inspired grid seal for authored releases and editorial kits.',
    render: (className = 'size-6') => <UniverseGlyph universe="gencreator" className={className} />,
  },
  {
    id: 'citadel-facet-sigil',
    name: 'Citadel facet sigil',
    universe: 'arcanea',
    purpose: 'Crystal cleavage diamond marker for world portals and canon chapters.',
    render: (className = 'size-6') => <UniverseGlyph universe="arcanea" className={className} />,
  },
  {
    id: 'dragonhearts-clasp',
    name: 'Collector tome clasp',
    universe: 'dragonhearts',
    purpose: 'Heirloom binding and embossed cornerwork divider icon.',
    render: (className = 'size-6') => <UniverseGlyph universe="dragonhearts" className={className} />,
  },
  {
    id: 'architect-truss',
    name: 'Architect structural mark',
    universe: 'frankx',
    purpose: 'Executive architecture proof badge and telemetry rail anchor.',
    render: (className = 'size-6') => <UniverseGlyph universe="frankx" className={className} />,
  },
  {
    id: 'folio-corner-filigree',
    name: 'Folio corner filigree',
    universe: 'dragonhearts',
    purpose: 'Precision hairline SVG corner ornament for collector spreads and leather frames.',
    render: (className = 'size-6') => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
        <path d="M3 21V5a2 2 0 0 1 2-2h16" />
        <path d="M7 21V9a2 2 0 0 1 2-2h12" />
        <path d="M7 11l4-4" />
        <circle cx="11.5" cy="11.5" r="1.5" />
      </svg>
    ),
  },
  {
    id: 'pbr-channel-cube',
    name: 'PBR shader node icon',
    universe: 'shared',
    purpose: 'Technical indicator for normal, roughness, transmission, and HDRI maps.',
    render: (className = 'size-6') => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
        <path d="M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3L12 3Z" />
        <path d="M12 12l7.5-4.3M12 12v9M12 12L4.5 7.7" />
      </svg>
    ),
  },
  {
    id: 'caustic-aperture',
    name: 'Optical caustic aperture',
    universe: 'shared',
    purpose: 'Indicates live WebGL refraction probe and lighting rig controls.',
    render: (className = 'size-6') => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3l3.2 9L12 21M3 12l9-3.2L21 12" />
      </svg>
    ),
  },
];
