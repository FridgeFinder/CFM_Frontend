// Regenerates public/map-sprites/{apple-inspired,fridge-finder-2}{,@2x}.{json,png}.
// Shields are drawn here; badge glyphs come from Material Icons.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const outputDirectory = new URL('../public/map-sprites/', import.meta.url);

function glyphPaths(name) {
  const source = readFileSync(
    require.resolve(`@mui/icons-material/${name}`),
    'utf8'
  );
  return [...source.matchAll(/\bd: "([^"]+)"/g)]
    .map(([, d]) => `<path d="${d}"/>`)
    .join('');
}

const themes = {
  'apple-inspired': {
    park: '#4fb35a',
    stadium: '#4fb35a',
    transit: '#3f74e0',
    culture: '#cf56a5',
    attraction: '#6a7fd6',
    food: '#ee8434',
    shop: '#eeb12f',
    education: '#94705f',
    interstate: '#3d7be8',
    interstateTop: '#dd6054',
    interstateOutline: '#6f7f9f',
    plate: '#48494b',
    city: '#1f2022',
  },
  // Sampled from the live fridgefinder.app basemap.
  'fridge-finder-2': {
    park: '#17a773',
    stadium: '#b56aff',
    transit: '#4a6276',
    culture: '#b56aff',
    attraction: '#b56aff',
    food: '#ff8126',
    shop: '#0597ff',
    education: '#78909c',
    interstate: '#3878c7',
    interstateTop: '#da6161',
    interstateOutline: '#9bafcf',
    plate: '#636467',
    city: '#2f3034',
  },
};

const badges = {
  park: ['Park', 'park'],
  stadium: ['Stadium', 'stadium'],
  airport: ['Flight', 'transit', 'square'],
  station: ['Train', 'transit', 'square'],
  ferry: ['DirectionsBoat', 'transit', 'square'],
  bus: ['DirectionsBus', 'transit', 'square'],
  museum: ['Museum', 'culture'],
  theatre: ['TheaterComedy', 'culture'],
  attraction: ['Star', 'attraction'],
  food: ['Restaurant', 'food'],
  cafe: ['LocalCafe', 'food'],
  bar: ['LocalBar', 'food'],
  shop: ['ShoppingBag', 'shop'],
  school: ['School', 'education'],
  library: ['LocalLibrary', 'education'],
};

function buildIcons(colors) {
  const icons = {};

  for (const [name, [glyph, color, shape]] of Object.entries(badges)) {
    const outline =
      shape === 'square'
        ? '<rect x="2" y="2" width="20" height="20" rx="5"'
        : '<circle cx="12" cy="12" r="10"';
    icons[`badge-${name}`] = {
      width: 24,
      height: 24,
      body: `${outline} fill="${colors[color]}" stroke="#fff" stroke-width="1.5"/>
      <g fill="#fff" transform="translate(5.4 5.4) scale(.55)">${glyphPaths(glyph)}</g>`,
    };
  }

  for (const [length, width] of [
    [1, 26],
    [2, 26],
    [3, 32],
    [4, 38],
    [5, 44],
  ]) {
    const w = width;
    const shield = (inset) => {
      const l = inset;
      const r = w - inset;
      const t = inset;
      const b = 26 - inset;
      const m = w / 2;
      return `M${l + 3} ${t}Q${m} ${t + 3} ${r - 3} ${t}Q${r + 0.5} ${t + 5} ${r} ${t + 10}C${r} ${b - 5} ${m + 4} ${b - 2} ${m} ${b}C${m - 4} ${b - 2} ${l} ${b - 5} ${l} ${t + 10}Q${l - 0.5} ${t + 5} ${l + 3} ${t}Z`;
    };
    icons[`shield-interstate-${length}`] = {
      width: w,
      height: 26,
      body: `<clipPath id="c"><path d="${shield(2.2)}"/></clipPath>
      <path d="${shield(0.6)}" fill="${colors.interstateOutline}"/><path d="${shield(1.2)}" fill="#fff"/>
      <g clip-path="url(#c)"><rect width="${w}" height="26" fill="${colors.interstate}"/><rect width="${w}" height="7.4" fill="${colors.interstateTop}"/><rect y="7.4" width="${w}" height="1" fill="#fff"/></g>`,
    };
    const plate = `<rect x=".5" y=".5" width="${w - 1}" height="25" rx="5" fill="${colors.plate}"/>`;
    icons[`shield-us-${length}`] = {
      width: w,
      height: 26,
      body: `${plate}<path fill="#fff" d="M6 4Q8 5.6 ${w / 2} 4Q${w - 8} 5.6 ${w - 6} 4L${w - 3} 7.4Q${w - 5} 10 ${w - 3.4} 14Q${w - 3} 19.6 ${w / 2 + 3} 20.6L${w / 2} 22.4L${w / 2 - 3} 20.6Q3 19.6 3.4 14Q5 10 3 7.4Z"/>`,
    };
    icons[`shield-road-${length}`] = {
      width: w,
      height: 26,
      body: `${plate}<rect x="3.5" y="4.5" width="${w - 7}" height="17" rx="8.5" fill="#fff"/>`,
    };
  }

  icons['city-dot'] = {
    width: 8,
    height: 8,
    body: `<circle cx="4" cy="4" r="2.9" fill="${colors.city}" stroke="#fff" stroke-width="1"/>`,
  };
  icons['city-ring'] = {
    width: 12,
    height: 12,
    body: `<circle cx="6" cy="6" r="5.4" fill="#fff"/><circle cx="6" cy="6" r="3.7" fill="#fff" stroke="${colors.city}" stroke-width="2"/>`,
  };

  return icons;
}

mkdirSync(outputDirectory, { recursive: true });

const sheetWidth = 256;
for (const [file, colors] of Object.entries(themes)) {
  const icons = buildIcons(colors);
  for (const ratio of [1, 2]) {
    const index = {};
    const composites = [];
    let x = 0;
    let y = 0;
    let rowHeight = 0;
    for (const [name, { width, height, body }] of Object.entries(icons)) {
      if (x + width > sheetWidth) {
        x = 0;
        y += rowHeight + 1;
        rowHeight = 0;
      }
      index[name] = {
        x: x * ratio,
        y: y * ratio,
        width: width * ratio,
        height: height * ratio,
        pixelRatio: ratio,
      };
      composites.push({
        input: Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width * ratio}" height="${height * ratio}" viewBox="0 0 ${width} ${height}">${body}</svg>`
        ),
        left: x * ratio,
        top: y * ratio,
      });
      x += width + 1;
      rowHeight = Math.max(rowHeight, height);
    }
    const base = `${file}${ratio === 2 ? '@2x' : ''}`;
    await sharp({
      create: {
        width: sheetWidth * ratio,
        height: (y + rowHeight) * ratio,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite(composites)
      .png({ compressionLevel: 9 })
      .toFile(new URL(`${base}.png`, outputDirectory).pathname);
    writeFileSync(
      new URL(`${base}.json`, outputDirectory),
      `${JSON.stringify(index, null, 2)}\n`
    );
  }
}
