import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const require = createRequire(resolve('frontend/package.json'));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Lucide = require('lucide-react');

const names = [
  'Accessibility','Activity','Airplay','AlarmClock','Album','AlertCircle','AlignCenter','Anchor','Aperture','Archive','ArrowDown','ArrowDownLeft','ArrowDownRight','ArrowLeft','ArrowRight','ArrowUp','ArrowUpLeft','ArrowUpRight','AtSign','Award','Axe','Baby','Backpack','BadgeCheck','BadgeInfo','Ban','Banknote','BarChart3','Barcode','Battery','Bell','Bike','Binoculars','Bird','Bluetooth','Bold','Book','Bookmark','Bot','Box','Briefcase','Brush','Bug','Building2','Bus','Cake','Calculator','Calendar','Camera','Car','Cast','Check','CheckCircle2','ChevronDown','ChevronLeft','ChevronRight','ChevronUp','Circle','Clipboard','Clock','Cloud','CloudDrizzle','CloudRain','Code','Coffee','Cog','Columns3','Compass','Copy','CreditCard','Crop','Crown','Cuboid','Database','Download','Droplet','Edit3','Eraser','Eye','EyeOff','File','FileImage','FileText','Film','Filter','Flag','Flame','Folder','FolderHeart','Frame','Gamepad2','Gauge','Gem','Gift','Globe','GraduationCap','Grid3X3','Hammer','Hand','HardDrive','Heart','HelpCircle','Hexagon','History','Home','Image','Inbox','Info','Italic','Key','Layers','Layout','LayoutDashboard','Leaf','Lightbulb','Link','List','LoaderCircle','Lock','LogIn','LogOut','Mail','Map','Maximize','Menu','MessageCircle','Mic','Minus','Monitor','Moon','MoreHorizontal','MousePointer2','Move','Music','Navigation','Notebook','Package','Paintbrush','Palette','PanelLeft','Paperclip','Pause','Pencil','PencilLine','PenTool','Percent','Phone','Pin','Play','Plus','Printer','Puzzle','Quote','Radio','Redo2','RefreshCcw','Repeat','RotateCcw','RotateCw','Save','Scan','Search','Send','Settings','Share2','Shield','ShieldCheck','ShoppingBag','Shuffle','SlidersHorizontal','Sparkles','Speaker','Star','Sun','Tag','Target','Terminal','ThumbsUp','Timer','Trash2','Trophy','Type','Undo2','Unlock','Upload','User','UserCircle','UserRound','Users','Video','Volume2','Wand2','Wallet','Watch','Waves','Wifi','Wind','X','ZoomIn','ZoomOut',
  'Album','Ampersand','AppWindow','Apple','Atom','AudioLines','Baby','Badge','BadgeAlert','BadgeDollarSign','BadgeHelp','BadgePercent','BadgePlus','Balloon','Banana','Beaker','Bean','Bed','Beer','BetweenHorizontalEnd','Blocks','Bolt','Bone','BookOpen','BookOpenCheck','BookOpenText','BookType','BookmarkCheck','BookmarkPlus','BoomBox','Brain','BrickWall','BriefcaseBusiness','BrushCleaning','BugOff','Cable','CakeSlice','Calculator','CalendarCheck','CalendarDays','CalendarHeart','CameraOff','Candy','CarFront','Carrot','ChartBar','ChartLine','ChartNoAxesCombined','ChartPie','CheckCheck','ChefHat','Cherry','Church','CircleHelp','CirclePlus','Clapperboard','ClipboardCheck','ClipboardList','CloudCog','CloudDownload','CloudUpload','Club','Code2','Compass','Construction','Contact','Cookie','CookingPot','CopyCheck','Cpu','Cross','Crosshair','CupSoda','Dam','Diamond','Disc','Dna','Dog','DoorOpen','Dribbble','Drill','Drum','Dumbbell','Earth','Ellipsis','EllipsisVertical','Equal','Expand','ExternalLink','Factory','Fan','FastForward','Feather','Fence','FerrisWheel','FileAudio','FileCheck','FileCode','FileDown','FileHeart','FilePlus','FileQuestion','FileSearch','FileSpreadsheet','FileUp','Fingerprint','FireExtinguisher','Fish','Flower','Flower2','Focus','Footprints','Forklift','Frame','Frown','Fuel','GalleryHorizontal','GalleryVertical','Gift','GitBranch','GitCommit','GitFork','GitMerge','GitPullRequest','GlassWater','Glasses','Goal','Grab','GraduationCap','Grape','Grid2X2','Grip','Hammer','HandHeart','HandMetal','Handshake','HardHat','Hash','Headphones','Headset','HeartHandshake','HeartPulse','History','Hotel','Hourglass','House','HousePlus','IceCream','IceCreamBowl','Images','Joystick','Kanban','Lamp','LampDesk','Landmark','Languages','Laptop','Laugh','Layers2','Library','LifeBuoy','LineChart','ListChecks','ListFilter','ListMusic','ListOrdered','ListTodo','Loader','Locate','LockKeyhole','Magnet','MailCheck','MapPin','Medal','Megaphone','MemoryStick','MessageSquare','Microscope','Milestone','Minimize','MonitorPlay','Mountain','Mouse','Move3D','Network','Newspaper','PaintBucket','PaintRoller','Paintbrush2','PanelTop','Paperclip','PartyPopper','Pen','PencilRuler','Pentagon','PersonStanding','PictureInPicture','PiggyBank','Pilcrow','Pipette','Pizza','Plane','Plug','Podcast','Pointer','Popcorn','Presentation','Projector','Puzzle','Rabbit','Radar','Rainbow','Receipt','Recycle','Redo','Refrigerator','Rocket','RollerCoaster','Route','Ruler','Sailboat','Satellite','School','Scissors','ScreenShare','Scroll','SendToBack','Server','Shapes','Share','Sheet','Shell','Ship','Shirt','Shovel','Signpost','Siren','Slice','Smile','Snowflake','Sofa','Soup','Sprout','Stamp','Store','StretchHorizontal','SunDim','SwatchBook','Swords','Table','Tablet','Tag','Tally1','Telescope','Tent','Text','Thermometer','ThumbsDown','Ticket','Tickets','TimerReset','ToggleLeft','ToggleRight','ToolCase','Train','Trash','TreeDeciduous','TreePine','Trello','Triangle','Truck','Tv','Umbrella','Underline','Unlink','UploadCloud','UserCheck','UserCog','UserPlus','UsersRound','Utensils','Vegan','Verified','Vibrate','Wand','Warehouse','WashingMachine','Webhook','Workflow','Wrench','XCircle','Zap','ZoomOut'
];

const uniqueNames = [...new Set(names)];
const symbols = [];
const validNames = [];
for (const name of uniqueNames) {
  const Icon = Lucide[name];
  if (!Icon || (typeof Icon !== 'object' && typeof Icon !== 'function')) continue;
  try {
    const markup = renderToStaticMarkup(React.createElement(Icon, { size: 24, strokeWidth: 1.85 }));
    if (!markup.startsWith('<svg')) continue;
    const inner = markup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const id = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    symbols.push(`<symbol id="${id}" viewBox="0 0 24 24">${inner}</symbol>`);
    validNames.push(id);
  } catch {
    // Skip exports that are not icon components.
  }
}

if (symbols.length < 200) {
  for (const [name, Icon] of Object.entries(Lucide)) {
    if (symbols.length >= 220) break;
    if (!/^[A-Z][A-Za-z0-9]+$/.test(name) || validNames.includes(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())) continue;
    if (!Icon || (typeof Icon !== 'object' && typeof Icon !== 'function')) continue;
    try {
      const markup = renderToStaticMarkup(React.createElement(Icon, { size: 24, strokeWidth: 1.85 }));
      if (!markup.startsWith('<svg')) continue;
      const inner = markup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const id = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      symbols.push(`<symbol id="${id}" viewBox="0 0 24 24">${inner}</symbol>`);
      validNames.push(id);
    } catch {
      // Only real renderable SVG icons are included in the sprite.
    }
  }
}

if (symbols.length < 200) {
  throw new Error(`Only ${symbols.length} Lucide SVGs were generated; at least 200 are required.`);
}

const output = resolve('frontend/public/icons/studio-icons.svg');
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>\n`);
await writeFile(resolve('frontend/lib/icon-catalog.ts'), `// Generated from Lucide's consistent 2px, round-terminal SVG family.\nexport const STUDIO_ICON_NAMES = ${JSON.stringify(validNames, null, 2)} as const;\nexport type StudioIconName = typeof STUDIO_ICON_NAMES[number];\n`);
console.log(`Generated ${symbols.length} studio SVG icons at ${output}`);
