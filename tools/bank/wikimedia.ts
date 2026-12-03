/** Wikimedia pageviews (English Wikipedia, human readers, monthly). CC0. */
import { createHash } from 'node:crypto';
import { cachedText } from './fetch';
import { at, list, num, str } from './json';
import { makeBar, makeLine, makePie, scaleCounts } from './make';
import type { Candidate } from './build';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FROM = 2022;
const TO = 2025;

/** Articles people look up at certain times of the year. Drawn as 36 months. */
const LINES = `Pumpkin|Groundhog Day|Daylight saving time|Perseids|Cherry blossom|Tulip|Oktoberfest|Aurora|Eggnog|Snowman|Sunflower|Watermelon|Strawberry|Asparagus|Mango|Cicada|Monarch butterfly|Firefly|Reindeer|Summer solstice|Winter solstice|Equinox|Meteor shower|April Fools' Day|Pi Day|Gingerbread|Mulled wine|Pumpkin pie|Cranberry sauce|Lemonade|Chestnut|Scarecrow|Fireworks|Alpine skiing|Photosynthesis|Pythagorean theorem|Periodic table|Water cycle|Mitosis|Plate tectonics|Leap year|Bonfire|Hibernation|Monsoon|Snowboarding|Maple syrup|Super Bowl|Halloween|Thanksgiving|Valentine's Day|Mother's Day|New Year's Eve|Academy Awards|Grammy Awards|Met Gala|Eurovision Song Contest|Wimbledon Championships|Tour de France|Hay fever|Sunburn|Sunscreen|Ice cream|Barbecue|Air conditioning|Boston Marathon|Kentucky Derby|Wordle|Mariah Carey|Taylor Swift|Snow day|Black Friday (shopping)|Cyber Monday|New Year's resolution|Spring break|Mosquito|Swimming pool|Independence Day (United States)|Hot dog|Turkey as food|Graduation ceremony|Autumn leaf color|Snowflake|Apple cider|Beach|Back-to-school|Tax Day|Father's Day|Labor Day|Memorial Day|Spring (season)|Summer|Autumn|Winter|March Madness|World Series|Stanley Cup|NBA Finals`.split('|');

/** Same idea, drawn as the twelve months of one year. Kept apart from LINES so no article appears twice. */
const MONTH_BARS = `Jack-o'-lantern|Solar eclipse|Lunar eclipse|Mooncake|Rhubarb|Igloo|Sled dog|Corn maze|Cross-country skiing|Ski jumping|Surfing|Quadratic formula|Food chain|Wasp|Hot chocolate|Iced tea|Blizzard|Sledding|Nutcracker|Geminids|Orionids|Supermoon|Holly|Heat wave|Ice skating|Kite|Picnic|Camping|Candy corn|Marshmallow Peeps|Saint Patrick's Day|Cinco de Mayo|Pumpkin spice latte|S'more|Popsicle|Snow globe|Sunglasses|Flip-flops|Umbrella|Scarf|Mitten|Water park|Roller coaster|Beach volleyball|Frozen yogurt|Smoothie|Soup|Chili con carne|Hot toddy|Sangria|Lemon bar`.split('|');

/** Twelve articles side by side. `Article>Label` renames an article. */
const THEMES: readonly (readonly [string, string])[] = [
  ['Dinosaurs', 'Tyrannosaurus>T. rex|Triceratops|Velociraptor|Stegosaurus|Spinosaurus|Brachiosaurus|Ankylosaurus|Allosaurus|Diplodocus|Iguanodon|Parasaurolophus>Parasaur.|Carnotaurus'],
  ['Fruits', 'Apple|Banana|Orange (fruit)>Orange|Mango|Durian|Pineapple|Kiwifruit|Papaya|Lychee|Pomegranate|Jackfruit|Blueberry'],
  ['Cheeses', 'Mozzarella|Cheddar cheese>Cheddar|Feta|Parmesan|Gouda cheese>Gouda|Brie|Camembert|Gruyère cheese>Gruyère|Halloumi|Ricotta|Manchego|Paneer'],
  ['Dog breeds', 'Labrador Retriever>Labrador|German Shepherd>Ger. Shepherd|Poodle|Border Collie|Dachshund|Beagle|Pug|Dalmatian dog>Dalmatian|Greyhound|Shiba Inu|Chihuahua (dog)>Chihuahua|Great Dane'],
  ['Musical instruments', 'Piano|Violin|Guitar|Accordion|Theremin|Bagpipes|Harp|Cello|Trumpet|Saxophone|Banjo|Didgeridoo'],
  ['Pasta shapes', 'Spaghetti|Penne|Fusilli|Farfalle|Tagliatelle|Ravioli|Rigatoni|Orecchiette|Gnocchi|Linguine|Macaroni|Orzo'],
  ['Gemstones', 'Diamond|Ruby|Emerald|Sapphire|Opal|Amethyst|Topaz|Garnet|Turquoise|Jade|Aquamarine (gem)>Aquamarine|Moonstone (gemstone)>Moonstone'],
  ['Board games', 'Chess|Go (game)>Go|Backgammon|Mahjong|Checkers|Shogi|Dominoes|Xiangqi|Reversi|Mancala|Nine men\'s morris|Ludo'],
  ['Chess openings', 'Sicilian Defence|Queen\'s Gambit|King\'s Gambit|Ruy Lopez|Italian Game|French Defence|Caro–Kann Defence|English Opening|London System|Scandinavian Defense>Scandinavian Defence|Dutch Defence|King\'s Indian Defence'],
  ['Sharks', 'Great white shark|Whale shark|Hammerhead shark|Tiger shark|Bull shark|Basking shark|Goblin shark|Greenland shark|Nurse shark|Megamouth shark|Blue shark|Shortfin mako shark'],
  ['Birds', 'Bald eagle|Peregrine falcon|Emu|Ostrich|Shoebill|Kiwi (bird)>Kiwi|Flamingo|Hummingbird|Puffin|Toucan|Kakapo|Magpie'],
  ['Chemical elements', 'Gold|Silver|Uranium|Helium|Lithium|Mercury (element)>Mercury|Titanium|Neon|Plutonium|Bismuth|Gallium|Sodium'],
  ['Mythical creatures', 'Dragon|Unicorn|Phoenix (mythology)>Phoenix|Kraken|Minotaur|Griffin|Basilisk|Mermaid|Werewolf|Banshee|Cyclopes|Sphinx'],
  ['Pokémon', 'Pikachu|Charizard|Bulbasaur|Squirtle|Charmander|Eevee|Mewtwo|Gengar|Snorlax|Jigglypuff|Lucario|Psyduck'],
  ['Game consoles', 'PlayStation 5>PS5|Nintendo Switch>Switch|Xbox Series X and Series S>Xbox Series|Game Boy|Nintendo 64>N64|PlayStation 2>PS2|Wii|Sega Genesis>Genesis|Atari 2600|Nintendo Entertainment System>NES|Steam Deck|Dreamcast'],
  ['Social apps', 'Instagram|TikTok|Facebook|YouTube|Reddit|Snapchat|Pinterest|LinkedIn|Tumblr|Discord|Threads (social network)>Threads|Bluesky'],
  ['Coffee drinks', 'Espresso|Cappuccino|Latte|Caffè Americano>Americano|Flat white|Caffè mocha>Mocha|Caffè macchiato>Macchiato|Cold brew coffee>Cold brew|Frappuccino|Affogato|Irish coffee|Turkish coffee'],
  ['Superheroes', 'Superman|Batman|Spider-Man|Wonder Woman|Iron Man|Captain America>Cap. America|Hulk|Thor (Marvel Comics)>Thor|Black Panther (character)>Black Panther|Wolverine (character)>Wolverine|Deadpool|Aquaman'],
  ['Disney films', 'Frozen (2013 film)>Frozen|The Lion King>Lion King|Moana (2016 film)>Moana|Encanto|Aladdin (1992 Disney film)>Aladdin|The Little Mermaid (1989 film)>Little Mermaid|Beauty and the Beast (1991 film)>Beauty and the Beast|Tangled|Mulan (1998 film)>Mulan|Zootopia|Coco (2017 film)>Coco|Bambi'],
  ['Sports', 'Association football>Soccer|Basketball|Cricket|Baseball|Tennis|Golf|Rugby union>Rugby|American football>Am. football|Ice hockey|Volleyball|Formula One>F1|Boxing'],
  ['Cryptids', 'Bigfoot|Loch Ness Monster|Chupacabra|Mothman|Yeti|Jersey Devil|Ogopogo|Bunyip|Mokele-mbembe|Jackalope|Flatwoods monster|Skunk ape'],
  ['Fast food chains', "McDonald's|Burger King|KFC|Subway (restaurant)>Subway|Taco Bell|Wendy's|Domino's|Pizza Hut|Chick-fil-A|Five Guys|In-N-Out Burger>In-N-Out|Starbucks"],
  ['Taylor Swift albums', 'Fearless (Taylor Swift album)>Fearless|Speak Now|Red (Taylor Swift album)>Red|1989 (Taylor Swift album)>1989|Reputation (album)>Reputation|Lover (album)>Lover|Folklore (Taylor Swift album)>Folklore|Evermore|Midnights|The Tortured Poets Department>Tortured Poets|Taylor Swift (album)>Taylor Swift|The Life of a Showgirl>Showgirl'],
  ['Space missions', 'Apollo 11|Voyager 1|Hubble Space Telescope>Hubble|James Webb Space Telescope>James Webb|International Space Station>ISS|Sputnik 1|Curiosity (rover)>Curiosity|Perseverance (rover)>Perseverance|Cassini–Huygens>Cassini|New Horizons|Apollo 13|Artemis program>Artemis'],
  ['Mountains', 'Mount Everest>Everest|K2|Kilimanjaro|Matterhorn|Mont Blanc|Denali|Mount Fuji>Fuji|Kangchenjunga|Aconcagua|Mount Elbrus>Elbrus|Mount Olympus>Olympus|Annapurna'],
  ['Pixar films', "Toy Story|A Bug's Life|Monsters, Inc.|Finding Nemo|The Incredibles|Cars (film)>Cars|Ratatouille (film)>Ratatouille|WALL-E|Up (2009 film)>Up|Inside Out (2015 film)>Inside Out|Coco (2017 film)>Coco|Soul (2020 film)>Soul"],
  ['Candy', "M&M's|Skittles|Snickers|Kit Kat|Twix|Reese's Peanut Butter Cups>Reese's|Haribo|Jolly Rancher|Starburst (confectionery)>Starburst|Nerds (candy)>Nerds|Sour Patch Kids|Twizzlers"],
  ['Cartoon characters', 'Mickey Mouse|SpongeBob SquarePants (character)>SpongeBob|Bugs Bunny|Homer Simpson>Homer|Scooby-Doo (character)>Scooby-Doo|Tom Cat>Tom (cat)|Jerry Mouse>Jerry (mouse)|Snoopy|Garfield (character)>Garfield|Peter Griffin|Pikachu|Shrek (character)>Shrek'],
  ['Video games', 'Minecraft|Fortnite|Roblox|Tetris|Pac-Man|Among Us|Grand Theft Auto V>GTA V|The Legend of Zelda: Breath of the Wild>Breath of the Wild|Animal Crossing: New Horizons>Animal Crossing|Super Mario Bros.|Pokémon Go|Call of Duty: Warzone>Warzone'],
  ['Car brands', 'Tesla, Inc.>Tesla|Toyota|Ford Motor Company>Ford|BMW|Honda|Mercedes-Benz|Ferrari|Lamborghini|Porsche|Volkswagen|Audi|Chevrolet'],
  ['Big cities', 'Tokyo|New York City>New York|London|Paris|Dubai|Los Angeles|Singapore|Rome|Sydney|Hong Kong|Barcelona|Istanbul'],
  ['Famous landmarks', 'Eiffel Tower|Statue of Liberty>Lady Liberty|Great Wall of China>Great Wall|Taj Mahal|Colosseum|Big Ben|Golden Gate Bridge>Golden Gate|Machu Picchu|Sydney Opera House>Opera House|Mount Rushmore>Rushmore|Stonehenge|Burj Khalifa'],
  ['Desserts', 'Cheesecake|Tiramisu|Brownie|Crème brûlée|Apple pie|Churro|Macaron|Baklava|Mochi|Cupcake|Pavlova (dessert)>Pavlova|Doughnut'],
  ['Snacks', "Doritos|Pringles|Cheetos|Lay's|Oreo|Popcorn|Pretzel|Nachos|Goldfish (cracker)>Goldfish|Ritz Crackers|Takis|Funyuns"],
  ['Sitcoms', 'Friends|The Office (American TV series)>The Office|Seinfeld|How I Met Your Mother>HIMYM|The Big Bang Theory>Big Bang|Brooklyn Nine-Nine>Brooklyn 99|Parks and Recreation>Parks & Rec|Modern Family|Arrested Development>Arrested Dev.|Community (TV series)>Community|Frasier|The Simpsons'],
  ['Hit TV shows', 'Stranger Things|Squid Game|Wednesday (TV series)>Wednesday|The Crown (TV series)>The Crown|Bridgerton|The Witcher (TV series)>The Witcher|Breaking Bad|Game of Thrones>Thrones|The Mandalorian>Mandalorian|The Last of Us (TV series)>The Last of Us|Money Heist|Ted Lasso'],
  ['Pop stars', 'Taylor Swift>Taylor|Beyoncé|Rihanna|Ariana Grande>Ariana|Billie Eilish>Billie|Dua Lipa|Lady Gaga|Ed Sheeran|Bruno Mars|Harry Styles|Sabrina Carpenter>Sabrina|Olivia Rodrigo>Olivia'],
  ['Theme parks', "Disneyland|Magic Kingdom|Universal Studios Hollywood|Disneyland Paris|Tokyo Disneyland|Cedar Point|Six Flags Magic Mountain|Europa-Park|Legoland|Busch Gardens Tampa Bay|Universal Studios Florida|Knott's Berry Farm"],
  ['Planets and friends', 'Mercury (planet)>Mercury|Venus|Earth|Mars|Jupiter|Saturn|Uranus|Neptune|Pluto|Moon|Sun|Ceres (dwarf planet)>Ceres'],
];

/** Five or six articles shown as shares of their combined views. */
const PIES: readonly (readonly [string, string])[] = [
  ['Big cats', 'Lion|Tiger|Leopard|Jaguar|Snow leopard'],
  ['Planets close to the Sun', 'Mercury (planet)>Mercury|Venus|Earth|Mars'],
  ['Gas and ice giants', 'Jupiter|Saturn|Uranus|Neptune'],
  ['Citrus fruits', 'Lemon|Lime (fruit)>Lime|Grapefruit|Yuzu|Pomelo'],
  ['Nuts', 'Almond|Cashew|Pistachio|Walnut|Hazelnut|Macadamia'],
  ['String instruments', 'Violin|Viola|Cello|Double bass|Harp'],
  ['Bears', 'Polar bear|Brown bear|Giant panda|American black bear|Sun bear|Sloth bear'],
  ['Pets', 'Dog|Cat|Hamster|Rabbit|Goldfish'],
  ['Oceans', 'Pacific Ocean>Pacific|Atlantic Ocean>Atlantic|Indian Ocean>Indian|Arctic Ocean>Arctic|Southern Ocean>Southern'],
  ['Great Lakes', 'Lake Superior>Superior|Lake Michigan>Michigan|Lake Huron>Huron|Lake Erie>Erie|Lake Ontario>Ontario'],
  ['Noodles', 'Ramen|Udon|Soba|Pho|Pad thai'],
  ['Classic strategy games', 'Chess|Go (game)>Go|Checkers|Backgammon|Shogi'],
  ['Famous towers', 'Eiffel Tower|Leaning Tower of Pisa|CN Tower|Tokyo Tower|Space Needle'],
  ['Primates', 'Chimpanzee|Gorilla|Orangutan|Bonobo|Gibbon'],
  ['Racket sports', 'Tennis|Badminton|Squash (sport)>Squash|Table tennis|Pickleball|Padel'],
  ['Metals', 'Gold|Silver|Copper|Platinum|Zinc'],
  ['Continents', 'Europe|Asia|Africa|South America|Antarctica|North America'],
  ['Sea creatures', 'Octopus|Jellyfish|Seahorse|Starfish|Squid'],
  ['The Beatles', 'John Lennon|Paul McCartney|George Harrison|Ringo Starr'],
  ['First Pokémon partners', 'Pikachu|Bulbasaur|Charmander|Squirtle'],
  ['Streaming services', 'Netflix|Disney+|Max (streaming service)>Max|Hulu|Amazon Prime Video>Prime Video'],
  ['Coffee chains', "Starbucks|Dunkin' Donuts>Dunkin'|Costa Coffee>Costa|Tim Hortons|Peet's Coffee>Peet's"],
  ['Star Wars films', 'Star Wars (film)>A New Hope|The Empire Strikes Back|Return of the Jedi|Star Wars: Episode I – The Phantom Menace>The Phantom Menace'],
  ['Seasons', 'Spring (season)>Spring|Summer|Autumn|Winter'],
  ['Weather', 'Rain|Snow|Hail|Fog|Thunderstorm'],
  ['Social apps for photos', 'Instagram|Snapchat|Pinterest|Flickr|BeReal'],
  ['Hogwarts houses', 'Gryffindor|Slytherin|Hufflepuff|Ravenclaw'],
  ['The Simpsons family', 'Homer Simpson>Homer|Marge Simpson>Marge|Bart Simpson>Bart|Lisa Simpson>Lisa|Maggie Simpson>Maggie'],
  ['Friends characters', 'Rachel Green>Rachel|Ross Geller>Ross|Monica Geller>Monica|Chandler Bing>Chandler|Joey Tribbiani>Joey|Phoebe Buffay>Phoebe'],
  ['Mario characters', 'Mario|Luigi|Princess Peach>Peach|Bowser (character)>Bowser|Yoshi|Wario'],
  ['Soft drinks', 'Coca-Cola|Pepsi|Sprite (drink)>Sprite|Fanta|Dr Pepper|7 Up'],
  ['Sneaker brands', 'Nike, Inc.>Nike|Adidas|Puma (brand)>Puma|New Balance|Reebok|Converse (shoe company)>Converse'],
  ['Car brands', 'Tesla, Inc.>Tesla|Toyota|Ford Motor Company>Ford|BMW|Honda'],
  ['Phones', 'iPhone|Samsung Galaxy|Google Pixel|OnePlus|Nokia'],
  ['Football clubs', 'Real Madrid CF>Real Madrid|FC Barcelona>Barcelona|Manchester United F.C.>Man United|Liverpool F.C.>Liverpool|FC Bayern Munich>Bayern'],
  ['Video game series', 'Minecraft|Fortnite|Grand Theft Auto>GTA|Call of Duty|The Legend of Zelda>Zelda'],
  ['Fruits', 'Apple|Banana|Orange (fruit)>Orange|Grape|Strawberry'],
  ['Pizzas', 'Margherita pizza>Margherita|Pepperoni|Hawaiian pizza>Hawaiian|Neapolitan pizza>Neapolitan|Chicago-style pizza>Chicago deep dish'],
  ['Ice cream flavours', 'Cookies and cream|Chocolate ice cream>Chocolate|Strawberry ice cream>Strawberry|Neapolitan ice cream>Neapolitan|Mint chocolate chip'],
  ['Original Avengers', 'Iron Man|Captain America|Thor (Marvel Comics)>Thor|Hulk|Black Widow (Natasha Romanova)>Black Widow|Hawkeye (Clint Barton)>Hawkeye'],
  ['Tech giants', 'Apple Inc.>Apple|Google|Microsoft|Amazon (company)>Amazon|Meta Platforms>Meta'],
  ['Spice Girls', 'Victoria Beckham>Posh|Mel B>Scary|Emma Bunton>Baby|Melanie C>Sporty|Geri Halliwell>Ginger'],
  ['Scooby-Doo gang', 'Scooby-Doo (character)>Scooby|Shaggy Rogers>Shaggy|Fred Jones (Scooby-Doo)>Fred|Daphne Blake>Daphne|Velma Dinkley>Velma'],
  ['Breakfast foods', 'Pancake|Waffle|Bacon|Croissant|Bagel|Omelette'],
  ['Board game classics', 'Monopoly (game)>Monopoly|Scrabble|Clue (board game)>Clue|Risk (game)>Risk|Catan'],
  ['Musicals', 'Hamilton (musical)>Hamilton|The Phantom of the Opera (1986 musical)>Phantom|Les Misérables (musical)>Les Mis|Wicked (musical)>Wicked|Cats (musical)>Cats'],
  ['Dog breeds', 'Labrador Retriever>Labrador|German Shepherd|Golden Retriever|French Bulldog|Poodle|Chihuahua (dog)>Chihuahua'],
  ['Spooky creatures', 'Witch|Vampire|Zombie|Ghost|Mummy'],
  ['Toy brands', 'Lego|Barbie|Hot Wheels|Nerf|Play-Doh'],
  ['Fast food giants', "McDonald's|Burger King|KFC|Subway (restaurant)>Subway|Wendy's"],
  ['Messaging apps', 'WhatsApp|Telegram (software)>Telegram|Signal (software)>Signal|WeChat|Discord'],
  ['Search engines', 'Google Search|Microsoft Bing>Bing|DuckDuckGo|Yahoo! Search>Yahoo'],
  ['Candy bars', 'Snickers|Kit Kat|Twix|Mars (chocolate bar)>Mars|Milky Way (chocolate bar)>Milky Way'],
  ['Famous dinosaurs', 'Tyrannosaurus>T. rex|Triceratops|Velociraptor|Stegosaurus|Brachiosaurus'],
  ['Harry Potter characters', 'Harry Potter (character)>Harry|Hermione Granger>Hermione|Ron Weasley>Ron|Albus Dumbledore>Dumbledore|Severus Snape>Snape|Lord Voldemort>Voldemort'],
  ['DC heroes', 'Batman|Superman|Wonder Woman|Flash (DC Comics character)>The Flash|Aquaman'],
  ['Music genres', 'Hip-hop>Hip hop|Rock music>Rock|Pop music>Pop|Jazz|Country music>Country'],
  ['Wonders of the world', 'Great Wall of China|Taj Mahal|Machu Picchu|Colosseum|Petra|Chichen Itza'],
  ['Famous paintings', 'Mona Lisa|The Starry Night|The Scream|Girl with a Pearl Earring|The Persistence of Memory'],
  ['Instruments', 'Piano|Guitar|Drum kit>Drums|Violin|Saxophone'],
  ['Cat breeds', 'Maine Coon|Siamese cat>Siamese|Persian cat>Persian|Ragdoll|Sphynx cat>Sphynx|Bengal cat>Bengal'],
  ['US sports leagues', 'National Football League>NFL|National Basketball Association>NBA|Major League Baseball>MLB|National Hockey League>NHL|Major League Soccer>MLS'],
  ['Nintendo heroes', 'Mario|Link (The Legend of Zelda)>Link|Pikachu|Kirby (character)>Kirby|Donkey Kong (character)>Donkey Kong'],
  ['Sesame Street', 'Elmo|Big Bird|Cookie Monster|Oscar the Grouch|Bert and Ernie'],
  ['Shakespeare plays', 'Hamlet|Macbeth|Romeo and Juliet|Othello|King Lear'],
  ['Desserts', 'Cake|Cookie|Brownie|Cheesecake|Doughnut'],
  ['Hot drinks', 'Coffee|Tea|Hot chocolate|Masala chai>Chai|Matcha'],
  ['Breakfast cereals', 'Cheerios|Frosted Flakes|Froot Loops|Lucky Charms|Corn flakes'],
  ['Social networks', 'Facebook|TikTok|X (social network)>X|YouTube|LinkedIn'],
  ['Pixar favourites', 'Toy Story|Finding Nemo|The Incredibles|Up (2009 film)>Up|Inside Out (2015 film)>Inside Out|Coco (2017 film)>Coco'],
  ['Winter sports', 'Ice hockey|Skiing|Snowboarding|Figure skating|Curling'],
  ['Chocolate brands', "The Hershey Company>Hershey's|Cadbury|Lindt|Ferrero Rocher|Toblerone"],
  ['Shrek characters', 'Shrek (character)>Shrek|Donkey (Shrek)>Donkey|Princess Fiona>Fiona|Puss in Boots (Shrek)>Puss in Boots|Lord Farquaad>Farquaad'],
  ['Disney princesses', 'Cinderella (Disney character)>Cinderella|Ariel (The Little Mermaid)>Ariel|Belle (Beauty and the Beast)>Belle|Jasmine (Aladdin)>Jasmine|Rapunzel (Disney)>Rapunzel|Moana (character)>Moana'],
  ['Olympic sports', 'Athletics (sport)>Athletics|Swimming (sport)>Swimming|Gymnastics|Basketball|Volleyball'],
];

const parse = (text: string): { article: string; label: string }[] =>
  text.split('|').map((t) => {
    const [article = '', label = article] = t.split('>');
    return { article, label: label.replace(/ \(.*\)$/, '') };
  });

/**
 * Pageviews count redirects separately, so a redirect's own count is far too low. This maps each title to the article
 * it leads to, and leaves out missing and disambiguation pages.
 */
const resolveTitles = async (titles: readonly string[]): Promise<Map<string, string>> => {
  const out = new Map<string, string>();
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const name = `wikimedia-titles/${createHash('sha1').update(batch.join('|')).digest('hex').slice(0, 12)}.json`;
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops' +
      `&ppprop=disambiguation&titles=${encodeURIComponent(batch.join('|'))}`;
    const query = at(JSON.parse((await cachedText(name, url, 6500)) ?? '{}'), 'query');
    const step = new Map(
      [...list(at(query, 'normalized')), ...list(at(query, 'redirects'))].map((r) => [str(at(r, 'from')), str(at(r, 'to'))])
    );
    const good = new Set(
      list(at(query, 'pages'))
        .filter((x) => at(x, 'missing') === undefined && at(x, 'pageprops', 'disambiguation') === undefined)
        .map((x) => str(at(x, 'title')))
    );
    for (const t of batch) {
      let to = t;
      for (let hop = 0; hop < 3; hop++) to = step.get(to) ?? to;
      if (good.has(to)) out.set(t, to);
      else console.warn(`No single Wikipedia article for "${t}"`);
      if (good.has(to) && to !== t) console.warn(`"${t}" is now "${to}"`);
    }
  }
  return out;
};

let canonical = new Map<string, string>();

/** Views keyed by "YYYY-MM"; null when the article has no data. */
const loadViews = async (article: string): Promise<Map<string, number> | null> => {
  const title = canonical.get(article);
  if (title === undefined) return null;
  const slug = title.replace(/ /g, '_');
  const url =
    'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/' +
    `${encodeURIComponent(slug)}/monthly/${FROM}010100/${TO}123100`;
  const body = await cachedText(`wikimedia/${encodeURIComponent(slug)}.json`, url, 6500);
  if (body === null) return null;
  return new Map(
    list(at(JSON.parse(body), 'items')).map((x) => {
      const t = str(at(x, 'timestamp'));
      return [`${t.slice(0, 4)}-${t.slice(4, 6)}`, num(at(x, 'views'))];
    })
  );
};

const key = (y: number, m: number): string => `${y}-${String(m).padStart(2, '0')}`;
/** How an article is named in a title: no disambiguator, and the everyday name where Wikipedia's differs. */
const TITLE_NAMES: Record<string, string> = {
  'Independence Day (United States)': 'Fourth of July',
  'Black Friday (shopping)': 'Black Friday',
  'Back-to-school': 'Back to school',
};
const nameOf = (a: string): string => TITLE_NAMES[a] ?? a.replace(/\s*\([^)]*\)$/, '');

const slugOf = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pageviewsUrl = (articles: readonly string[], from: string, to: string): string =>
  `https://pageviews.wmcloud.org/?project=en.wikipedia.org&platform=all-access&agent=user&redirects=0&start=${from}&end=${to}` +
  `&pages=${articles.slice(0, 10).map((a) => encodeURIComponent((canonical.get(a) ?? a).replace(/ /g, '_'))).join('|')}`;
const common = { source: 'Wikimedia Foundation, Analytics API', license: 'CC0 1.0' };
/** NaN when a month is missing or far below the rest, which is what a renamed article looks like. */
const yearTotal = (v: Map<string, number> | null, y: number): number => {
  const views = MONTHS.map((_, i) => v?.get(key(y, i + 1)) ?? NaN).sort((a, b) => a - b);
  if ((views[0] ?? 0) < 0.05 * (views[6] ?? 0)) return NaN;
  return views.reduce((s, x) => s + x, 0);
};

export const wikimediaCandidates = async (): Promise<Candidate[]> => {
  const out: Candidate[] = [];
  const listed = [...THEMES, ...PIES].flatMap(([, text]) => parse(text).map((x) => x.article));
  canonical = await resolveTitles([...new Set([...LINES, ...MONTH_BARS, ...listed])]);
  for (const a of LINES) {
    const v = await loadViews(a);
    const run = [TO - 2, TO - 1, TO].flatMap((y) => MONTHS.map((m, i) => ({ label: `${m} ${y}`, k: key(y, i + 1) })));
    const { values, unit } = scaleCounts(run.map(({ k }) => v?.get(k) ?? NaN), 'views');
    const id = `wiki-line-${slugOf(a)}`;
    out.push({
      source: 'wikimedia', series: 'wiki-line', entity: a,
      chart: makeLine(
        {
          ...common, id, unit, title: `${nameOf(a)}: Wikipedia views per month`,
          sourceUrl: pageviewsUrl([a], `${TO - 2}-01`, `${TO}-12`), tags: ['wikipedia', 'season'],
        },
        run.map((r) => r.label), values
      ),
    });
  }
  for (const [i, a] of MONTH_BARS.entries()) {
    const v = await loadViews(a);
    const year = TO - (i % 3);
    const { values, unit } = scaleCounts(MONTHS.map((_, m) => v?.get(key(year, m + 1)) ?? NaN), 'views');
    out.push({
      source: 'wikimedia', series: 'wiki-month-bars', entity: a,
      chart: makeBar(
        {
          ...common, id: `wiki-bar-month-${slugOf(a)}`, unit, title: `${nameOf(a)}: Wikipedia views by month, ${year}`,
          sourceUrl: pageviewsUrl([a], `${year}-01`, `${year}-12`), tags: ['wikipedia', 'season'],
        },
        MONTHS, values
      ),
    });
  }
  for (const [theme, text] of THEMES) {
    const items = parse(text).sort((a, b) => (a.label < b.label ? -1 : 1));
    const raw: number[] = [];
    for (const { article } of items) raw.push(yearTotal(await loadViews(article), TO));
    const { values, unit } = scaleCounts(raw, 'views');
    out.push({
      source: 'wikimedia', series: 'wiki-theme-bars', entity: theme,
      chart: makeBar(
        {
          ...common, id: `wiki-bar-${slugOf(theme)}`, unit, title: `${theme}: Wikipedia views in ${TO}`,
          sourceUrl: pageviewsUrl(items.map((x) => x.article), `${TO}-01`, `${TO}-12`), tags: ['wikipedia', 'theme'],
        },
        items.map((x) => x.label), values
      ),
    });
  }
  for (const [theme, text] of PIES) {
    const items = parse(text);
    const slices: { label: string; value: number }[] = [];
    for (const { article, label } of items) slices.push({ label, value: yearTotal(await loadViews(article), TO) });
    out.push({
      source: 'wikimedia', series: 'wiki-pie', entity: theme,
      chart: makePie(
        {
          ...common, id: `wiki-pie-${slugOf(theme)}`, unit: '% of views', title: `${theme}: share of Wikipedia views, ${TO}`,
          sourceUrl: pageviewsUrl(items.map((x) => x.article), `${TO}-01`, `${TO}-12`), tags: ['wikipedia', 'theme'],
        },
        slices, null
      ),
    });
  }
  return out;
};
