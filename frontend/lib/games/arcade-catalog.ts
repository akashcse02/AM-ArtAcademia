export type ArcadeGameId =
  | 'hue-hunter' | 'shade-ladder' | 'pigment-outlier' | 'shape-counter' | 'pattern-keeper'
  | 'mirror-artist' | 'warm-cool' | 'complement-pair' | 'analogous-artist' | 'contrast-master'
  | 'silhouette-hunt' | 'grid-recall' | 'composition-balance' | 'gradient-guide' | 'color-mixer'
  | 'value-sort' | 'saturation-check' | 'symmetry-scout' | 'tile-turner' | 'brush-match'
  | 'negative-space' | 'difference-detective' | 'rhythm-maker' | 'pigment-library' | 'shadow-study';

export type ArcadeOption = { label: string; color?: string; motif?: string };
export type ArcadeChallenge = { prompt: string; hint: string; targetColor?: string; sequence?: string[]; options: ArcadeOption[]; answer: number; explanation: string };
export type ArcadeGame = { id: ArcadeGameId; title: string; bangla: string; description: string; category: string; difficulty: 'easy' | 'medium' | 'hard' };

export const ARCADE_GAMES: ArcadeGame[] = [
  { id: 'hue-hunter', title: 'Hue Hunter', bangla: 'রঙের শিকারি', description: 'Find the matching hue in a lively pigment set.', category: 'Colour', difficulty: 'easy' },
  { id: 'shade-ladder', title: 'Shade Ladder', bangla: 'শেডের সিঁড়ি', description: 'Recognise the exact shade among close neighbours.', category: 'Colour', difficulty: 'easy' },
  { id: 'pigment-outlier', title: 'Pigment Outlier', bangla: 'ভিন্ন রঙ খুঁজে নাও', description: 'Spot the one pigment that does not belong.', category: 'Colour', difficulty: 'medium' },
  { id: 'shape-counter', title: 'Shape Counter', bangla: 'আকৃতি গুনো', description: 'Count the shapes in the studio sketch.', category: 'Shape', difficulty: 'easy' },
  { id: 'pattern-keeper', title: 'Pattern Keeper', bangla: 'প্যাটার্ন মনে রাখো', description: 'Complete a repeating colour sequence.', category: 'Pattern', difficulty: 'easy' },
  { id: 'mirror-artist', title: 'Mirror Artist', bangla: 'আয়নার শিল্পী', description: 'Choose the true mirror reflection.', category: 'Shape', difficulty: 'medium' },
  { id: 'warm-cool', title: 'Warm or Cool', bangla: 'উষ্ণ না শীতল', description: 'Read the temperature of a colour.', category: 'Colour', difficulty: 'easy' },
  { id: 'complement-pair', title: 'Complement Pair', bangla: 'পরিপূরক জুটি', description: 'Pair a pigment with its colour-wheel opposite.', category: 'Colour', difficulty: 'medium' },
  { id: 'analogous-artist', title: 'Analogous Artist', bangla: 'সন্নিহিত রঙ', description: 'Find a neighbour on the colour wheel.', category: 'Colour', difficulty: 'medium' },
  { id: 'contrast-master', title: 'Contrast Master', bangla: 'কনট্রাস্ট মাস্টার', description: 'Choose the colour with the strongest contrast.', category: 'Colour', difficulty: 'medium' },
  { id: 'silhouette-hunt', title: 'Silhouette Hunt', bangla: 'ছায়া-আকৃতি', description: 'Match a silhouette to its object.', category: 'Shape', difficulty: 'easy' },
  { id: 'grid-recall', title: 'Grid Recall', bangla: 'গ্রিড মনে রাখো', description: 'Remember the order of a tiny art grid.', category: 'Memory', difficulty: 'hard' },
  { id: 'composition-balance', title: 'Composition Balance', bangla: 'কম্পোজিশনের ভারসাম্য', description: 'Choose the composition with visual balance.', category: 'Composition', difficulty: 'hard' },
  { id: 'gradient-guide', title: 'Gradient Guide', bangla: 'গ্রেডিয়েন্ট গাইড', description: 'Identify the correct gradient direction.', category: 'Colour', difficulty: 'easy' },
  { id: 'color-mixer', title: 'Colour Mixer', bangla: 'রঙ মেশাও', description: 'Predict the result of mixing two pigments.', category: 'Colour', difficulty: 'medium' },
  { id: 'value-sort', title: 'Value Sort', bangla: 'আলোর মাত্রা', description: 'Find the darkest value in the set.', category: 'Colour', difficulty: 'easy' },
  { id: 'saturation-check', title: 'Saturation Check', bangla: 'রঙের তীব্রতা', description: 'Pick the most vivid pigment.', category: 'Colour', difficulty: 'medium' },
  { id: 'symmetry-scout', title: 'Symmetry Scout', bangla: 'প্রতিসাম্য খুঁজে নাও', description: 'Spot the perfectly symmetrical motif.', category: 'Shape', difficulty: 'medium' },
  { id: 'tile-turner', title: 'Tile Turner', bangla: 'টাইল ঘোরাও', description: 'Work out the rotation needed to align a tile.', category: 'Puzzle', difficulty: 'medium' },
  { id: 'brush-match', title: 'Brush Match', bangla: 'ব্রাশ বেছে নাও', description: 'Match a mark-making task to the right brush.', category: 'Drawing', difficulty: 'easy' },
  { id: 'negative-space', title: 'Negative Space', bangla: 'ফাঁকা জায়গার খেলা', description: 'Find the layout with the clearest breathing room.', category: 'Composition', difficulty: 'hard' },
  { id: 'difference-detective', title: 'Difference Detective', bangla: 'পার্থক্য খুঁজে নাও', description: 'Find the one detail that breaks the pattern.', category: 'Memory', difficulty: 'medium' },
  { id: 'rhythm-maker', title: 'Rhythm Maker', bangla: 'ছন্দ মিলাও', description: 'Continue a sequence of visual marks.', category: 'Pattern', difficulty: 'medium' },
  { id: 'pigment-library', title: 'Pigment Library', bangla: 'পিগমেন্ট লাইব্রেরি', description: 'Recognise a traditional artist pigment.', category: 'Knowledge', difficulty: 'hard' },
  { id: 'shadow-study', title: 'Shadow Study', bangla: 'ছায়া আঁকার পাঠ', description: 'Choose a believable shadow colour.', category: 'Light', difficulty: 'hard' },
];

const rand = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - .5);
const hex = (h: number, s = 72, l = 52) => `hsl(${h} ${s}% ${l}%)`;
const hue = () => rand(360);
const options = (items: ArcadeOption[], answer: number, explanation: string): ArcadeChallenge => ({ prompt: '', hint: 'Look closely at the visual clue.', options, answer, explanation });

export function createArcadeChallenge(gameId: ArcadeGameId, round: number): ArcadeChallenge {
  const h = hue();
  switch (gameId) {
    case 'hue-hunter': {
      const colors = [hex(h), hex((h + 35) % 360), hex((h + 180) % 360), hex((h + 70) % 360)];
      const shuffled = shuffle(colors); const answer = shuffled.findIndex((item) => item === colors[0]);
      return { ...options(shuffled.map((color) => ({ label: color.toUpperCase(), color })), answer, 'The matching swatch has the same hue as the target.'), prompt: 'Find the pigment that matches the target hue.', hint: 'Ignore brightness differences; compare the hue family.', targetColor: colors[0] };
    }
    case 'shade-ladder': {
      const colors = [hex(h, 66, 42), hex(h, 66, 52), hex(h, 66, 62), hex(h, 66, 72)];
      const target = colors[round % colors.length]; const shuffled = shuffle(colors);
      return { ...options(shuffled.map((color) => ({ label: color.toUpperCase(), color })), shuffled.indexOf(target), 'The target and answer share the same hue and lightness.'), prompt: 'Match the exact shade shown.', hint: 'Compare both lightness and saturation.', targetColor: target };
    }
    case 'pigment-outlier': {
      const colors = [hex(h, 65, 52), hex((h + 8) % 360, 67, 50), hex((h + 15) % 360, 62, 55), hex((h + 150) % 360, 68, 52)];
      return { ...options(colors.map((color) => ({ label: color.toUpperCase(), color })), 3, 'Three swatches sit near one another on the colour wheel; one is far away.'), prompt: 'Which pigment is the outlier?', hint: 'Look for the swatch farthest around the colour wheel.', sequence: colors };
    }
    case 'shape-counter': {
      const count = 3 + rand(7); const symbols = Array.from({ length: count }, () => '●');
      const answer = count;
      return { ...options([count - 2, count - 1, count, count + 1].map((value) => ({ label: String(value) })), 2, `There are ${count} circles in the sketch.`), prompt: `Count the circles: ${symbols.join('  ')}`, hint: 'Count each mark once from left to right.' };
    }
    case 'pattern-keeper': {
      const pair = [hex(h), hex((h + 120) % 360)]; const sequence = [pair[0], pair[1], pair[0], pair[1], pair[0]];
      const answerColor = pair[1]; const distractors = [pair[0], hex((h + 55) % 360), hex((h + 220) % 360)]; const shuffled = shuffle([answerColor, ...distractors]);
      return { ...options(shuffled.map((color) => ({ label: color.toUpperCase(), color })), shuffled.indexOf(answerColor), 'The sequence alternates between two pigments.'), prompt: 'Continue the repeating colour pattern.', hint: 'Notice the alternating order.', sequence };
    }
    case 'mirror-artist': {
      const motifs = ['◀ ● ▶', '▲ ■ ▲', '◢ ● ◣', '◆ ○ ◇']; const correct = motifs[round % motifs.length]; const all = shuffle([correct, '◀ ● ◢', '▲ ■ ◣', '◆ ○ ◁']);
      return { ...options(all.map((label) => ({ label, motif: label })), all.indexOf(correct), 'A mirror reflection has matching left and right sides.'), prompt: 'Choose the motif with matching mirror sides.', hint: 'Compare the left and right halves.' };
    }
    case 'warm-cool': {
      const color = hex(h, 70, 52); const warm = h < 70 || h > 330 || (h > 285 && h < 330); const correct = warm ? 'Warm' : 'Cool'; const all = shuffle(['Warm', 'Cool', 'Neutral', 'Earthy']);
      return { ...options(all.map((label) => ({ label })), all.indexOf(correct), `Hue ${h}° is classified as ${correct.toLowerCase()} in this challenge.`), prompt: `Is this pigment warm or cool?`, hint: 'Reds, oranges and yellows tend warm; blues and many greens tend cool.', targetColor: color };
    }
    case 'complement-pair': {
      const target = hex(h); const correct = hex((h + 180) % 360); const all = shuffle([correct, hex((h + 30) % 360), hex((h + 90) % 360), hex((h + 210) % 360)]);
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(correct), 'Complementary hues sit opposite one another on the colour wheel.'), prompt: 'Find the complementary colour.', hint: 'Move about 180 degrees around the colour wheel.', targetColor: target };
    }
    case 'analogous-artist': {
      const target = hex(h); const correct = hex((h + 28) % 360); const all = shuffle([correct, hex((h + 125) % 360), hex((h + 185) % 360), hex((h + 250) % 360)]);
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(correct), 'Analogous colours sit next to one another on the colour wheel.'), prompt: 'Choose a close neighbour of the target hue.', hint: 'Look for a small hue shift, not an opposite.', targetColor: target };
    }
    case 'contrast-master': {
      const bg = hex(h, 65, 50); const candidates = ['#ffffff', '#111111', hex(h, 60, 48), hex((h + 35) % 360, 50, 48)];
      const target = '#111111'; const all = shuffle(candidates);
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(target), 'The strongest contrast comes from the largest luminance difference.'), prompt: 'Which swatch contrasts most with the background?', hint: 'Compare lightness difference, not just hue.', targetColor: bg };
    }
    case 'silhouette-hunt': {
      const correct = ['Leaf', 'Star', 'Crescent', 'Diamond'][round % 4]; const all = shuffle([correct, 'Cloud', 'Heart', 'Hexagon']);
      return { ...options(all.map((label) => ({ label, motif: label === 'Leaf' ? '◖' : label === 'Star' ? '✦' : label === 'Crescent' ? '☾' : label === 'Diamond' ? '◇' : label === 'Cloud' ? '☁' : label === 'Heart' ? '♡' : '⬡' })), all.indexOf(correct), `The silhouette shown is a ${correct.toLowerCase()}.`), prompt: `Match this silhouette: ${correct === 'Leaf' ? '◖' : correct === 'Star' ? '✦' : correct === 'Crescent' ? '☾' : '◇'}`, hint: 'Focus on the outside contour.' };
    }
    case 'grid-recall': {
      const sequence = Array.from({ length: 4 }, () => ['●','▲','■','◆'][rand(4)]); const correct = sequence[3]; const all = shuffle(['●','▲','■','◆']);
      return { ...options(all.map((label) => ({ label, motif: label })), all.indexOf(correct), `The last tile in the sequence is ${correct}.`), prompt: `Remember the grid order: ${sequence.join('  ')}`, hint: 'Read the tiles from left to right.', sequence };
    }
    case 'composition-balance': {
      const all = shuffle(['Balanced: 2 marks on each side', 'Left-heavy: 4 marks left, 1 right', 'Right-heavy: 1 mark left, 4 right', 'Top-heavy: all marks near the top']);
      return { ...options(all.map((label) => ({ label })), all.indexOf('Balanced: 2 marks on each side'), 'Balanced compositions distribute visual weight across the frame.'), prompt: 'Which layout feels most balanced?', hint: 'Look for even visual weight, not necessarily identical objects.' };
    }
    case 'gradient-guide': {
      const correct = ['Linear · left to right', 'Linear · top to bottom', 'Radial · centre outward', 'Conic · around a centre'][round % 4]; const all = shuffle([correct, ...['Linear · left to right', 'Linear · top to bottom', 'Radial · centre outward', 'Conic · around a centre'].filter((item) => item !== correct)]);
      return { ...options(all.map((label) => ({ label })), all.indexOf(correct), 'Gradient direction describes how the colour transition travels.'), prompt: `Choose this gradient: ${correct}`, hint: 'Linear moves along a line; radial spreads from a centre; conic rotates around a centre.' };
    }
    case 'color-mixer': {
      const a = rand(256), b = rand(256), c = rand(256); const d = rand(256); const toHex = (v:number) => v.toString(16).padStart(2,'0'); const mixed = `#${toHex(Math.round((a+d)/2))}${toHex(Math.round((b+100)/2))}${toHex(Math.round((c+60)/2))}`; const all = shuffle([mixed, `#${toHex(a)}${toHex(b)}${toHex(c)}`, '#d94b35', '#426d91']);
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(mixed), 'Mixing two pigments moves the result between their channel values.'), prompt: 'Choose the blended pigment result.', hint: 'The mix should sit between the two source pigments.', sequence: [`rgb(${a},${b},${c})`,`rgb(${d},100,60)`] };
    }
    case 'value-sort': {
      const colors = [hex(h, 70, 20), hex(h, 70, 38), hex(h, 70, 58), hex(h, 70, 78)]; const all = shuffle(colors); const darkest = colors[0];
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(darkest), 'Value is the lightness or darkness of a colour.'), prompt: 'Select the darkest pigment.', hint: 'Compare lightness; ignore hue.', sequence: colors };
    }
    case 'saturation-check': {
      const colors = [hex(h, 22, 52), hex(h, 48, 52), hex(h, 92, 52), hex(h, 68, 52)]; const all = shuffle(colors); const vivid = colors[2];
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(vivid), 'Higher saturation means a more intense, less grey colour.'), prompt: 'Which pigment is the most vivid?', hint: 'Choose the strongest, least muted colour.', sequence: colors };
    }
    case 'symmetry-scout': {
      const all = shuffle(['● ▲ ●', '◀ ◆ ▶', '▲ ■ ◢', '◖ ● ◗']); const correct = '◀ ◆ ▶';
      return { ...options(all.map((label) => ({ label, motif: label })), all.indexOf(correct), 'The correct motif has mirrored left and right forms.'), prompt: 'Find the perfectly symmetrical motif.', hint: 'Compare the left and right sides around the centre.' };
    }
    case 'tile-turner': {
      const target = [90, 180, 270][round % 3]; const all = shuffle([target, 0, 90, 180, 270].filter((value, index, arr) => arr.indexOf(value) === index));
      return { ...options(all.map((value) => ({ label: `${value}°` })), all.indexOf(target), `A ${target}° turn aligns the tile.`), prompt: 'How far should the tile rotate to face the marked direction?', hint: 'A quarter turn is 90 degrees; a half turn is 180 degrees.' };
    }
    case 'brush-match': {
      const tasks = [{ prompt:'Paint a soft, even wash.', answer:'Round watercolor', opts:['Round watercolor','Dry bristle','Calligraphy nib','Splatter brush'] }, { prompt:'Create a crisp, expressive letter stroke.', answer:'Calligraphy nib', opts:['Airbrush','Calligraphy nib','Fan brush','Chalk'] }, { prompt:'Make broken, textured marks.', answer:'Dry bristle', opts:['Soft round','Dry bristle','Watercolor wash','Marker bullet'] }]; const task = tasks[round % tasks.length]; const all = shuffle(task.opts);
      return { ...options(all.map((label) => ({ label })), all.indexOf(task.answer), `${task.answer} best suits the task.`), prompt: task.prompt, hint: 'Think about edge quality, texture and mark shape.' };
    }
    case 'negative-space': {
      const all = shuffle(['One focal point with generous open paper', 'Objects pressed against every edge', 'Equal-sized objects filling the whole frame', 'Several focal points competing in each corner']); const correct = 'One focal point with generous open paper';
      return { ...options(all.map((label) => ({ label })), all.indexOf(correct), 'Negative space gives the subject room to breathe.'), prompt: 'Which layout uses negative space most effectively?', hint: 'Look for clear breathing room around one main subject.' };
    }
    case 'difference-detective': {
      const all = shuffle(['● ● ● ▲ ●', '● ● ● ● ▲', '● ▲ ● ● ●', '▲ ● ● ● ●']); const correct = '● ● ● ▲ ●';
      return { ...options(all.map((label) => ({ label, motif: label })), all.indexOf(correct), 'One triangle interrupts a row of circles.'), prompt: 'Choose the row where the different mark is in the centre.', hint: 'Find the triangle and check its position.' };
    }
    case 'rhythm-maker': {
      const sequence = ['●','▲','●','▲','●']; const all = shuffle(['▲','●','■','◆']);
      return { ...options(all.map((label) => ({ label, motif: label })), all.indexOf('▲'), 'The visual rhythm alternates circle, triangle, circle, triangle.'), prompt: `Continue the rhythm: ${sequence.join('  ')}  ?`, hint: 'Identify the repeating two-mark beat.' };
    }
    case 'pigment-library': {
      const target = ['#c85b3d','#d5a441','#55725a','#4f6c8b'][round % 4]; const data = [{c:'#c85b3d',n:'Vermilion'},{c:'#d5a441',n:'Ochre'},{c:'#55725a',n:'Moss green'},{c:'#4f6c8b',n:'Indigo ink'}]; const correct = data.find((x)=>x.c===target)!; const all = shuffle(data);
      return { ...options(all.map((item) => ({ label: item.n, color: item.c })), all.findIndex((item)=>item.c===target), `${correct.n} is the pigment name for this swatch.`), prompt: 'Name this studio pigment.', hint: 'Learn the studio palette: vermilion, ochre, moss and indigo.', targetColor: target };
    }
    case 'shadow-study': {
      const target = hex(h, 70, 65); const correct = hex((h + 210) % 360, 32, 28); const all = shuffle([correct, '#000000', hex(h, 65, 35), '#ffffff']);
      return { ...options(all.map((color) => ({ label: color.toUpperCase(), color })), all.indexOf(correct), 'A coloured shadow often uses a cooler, muted version of the surrounding light and pigment.'), prompt: 'Choose a believable coloured shadow for the target.', hint: 'Avoid pure black; use a muted, cooler colour.', targetColor: target };
    }
  }
}
