// Memorable 3-word slug generator (adjective-noun-noun)

const ADJECTIVES = [
  'amber', 'breezy', 'bright', 'brisk', 'calm', 'cheery', 'chill', 'clever',
  'cozy', 'crisp', 'dapper', 'dizzy', 'dreamy', 'eager', 'fancy', 'fizzy',
  'fluffy', 'fresh', 'frosty', 'funky', 'fuzzy', 'gentle', 'giddy', 'glad',
  'golden', 'groovy', 'happy', 'hazy', 'honest', 'jolly', 'juicy', 'keen',
  'kind', 'lively', 'lucky', 'lunar', 'magic', 'mellow', 'merry', 'minty',
  'misty', 'neat', 'nifty', 'noble', 'peachy', 'peppy', 'perky', 'plucky',
  'polite', 'pretty', 'proud', 'quick', 'quiet', 'quirky', 'rad', 'rainy',
  'rapid', 'rosy', 'rustic', 'salty', 'sassy', 'savvy', 'shiny', 'silly',
  'slick', 'smart', 'smooth', 'snappy', 'snug', 'soft', 'solar', 'spicy',
  'spiffy', 'spry', 'starry', 'steady', 'sunny', 'super', 'sweet', 'swift',
  'tangy', 'tidy', 'toasty', 'trendy', 'vivid', 'warm', 'wavy', 'wild',
  'witty', 'zany', 'zesty', 'zippy'
];

const NOUNS_A = [
  'acorn', 'apple', 'apricot', 'avocado', 'bagel', 'bamboo', 'banana', 'berry',
  'biscuit', 'breeze', 'bubble', 'butter', 'cactus', 'canyon', 'carrot', 'cedar',
  'cherry', 'clover', 'cocoa', 'coffee', 'comet', 'cookie', 'coral', 'cosmos',
  'crayon', 'daisy', 'donut', 'doodle', 'drizzle', 'ember', 'fable', 'feather',
  'fern', 'fig', 'fizz', 'flame', 'flower', 'forest', 'garden', 'ginger',
  'glacier', 'grape', 'guava', 'harbor', 'hazel', 'honey', 'island', 'jasper',
  'jelly', 'kiwi', 'lagoon', 'lantern', 'lemon', 'lilac', 'lotus', 'lychee',
  'mango', 'maple', 'meadow', 'melon', 'mocha', 'muffin', 'nebula', 'nectar',
  'noodle', 'nutmeg', 'olive', 'orange', 'orchid', 'papaya', 'peach', 'peanut',
  'pebble', 'pepper', 'petal', 'pickle', 'pine', 'planet', 'plum', 'pocket',
  'popcorn', 'pretzel', 'pumpkin', 'quartz', 'radish', 'rain', 'ribbon', 'ripple',
  'river', 'saffron', 'sprout', 'star', 'sunset', 'taco', 'tangerine', 'teacup',
  'thistle', 'toast', 'tomato', 'tulip', 'vanilla', 'velvet', 'waffle', 'walnut',
  'willow', 'zephyr'
];

const NOUNS_B = [
  'alpaca', 'badger', 'beaver', 'beetle', 'bison', 'bobcat', 'bunny', 'canary',
  'cat', 'cheetah', 'chipmunk', 'cobra', 'condor', 'corgi', 'cougar', 'crab',
  'crane', 'cricket', 'crow', 'deer', 'dingo', 'dolphin', 'dove', 'dragon',
  'duck', 'eagle', 'egret', 'elk', 'falcon', 'ferret', 'finch', 'flamingo',
  'fox', 'frog', 'gazelle', 'gecko', 'gerbil', 'giraffe', 'goat', 'goose',
  'gopher', 'gull', 'hamster', 'hare', 'hawk', 'hedgehog', 'heron', 'hippo',
  'hornet', 'hound', 'husky', 'ibis', 'iguana', 'impala', 'jackal', 'jaguar',
  'jay', 'koala', 'lemur', 'leopard', 'llama', 'lobster', 'loon', 'lynx',
  'macaw', 'magpie', 'manatee', 'marmot', 'marten', 'meerkat', 'mink', 'mole',
  'monkey', 'moose', 'moth', 'mouse', 'narwhal', 'newt', 'ocelot', 'octopus',
  'oriole', 'osprey', 'otter', 'owl', 'panda', 'panther', 'parrot', 'peacock',
  'pelican', 'penguin', 'pigeon', 'platypus', 'pony', 'puffin', 'puma', 'quail',
  'quokka', 'rabbit', 'raccoon', 'raven', 'robin', 'seal', 'shark', 'sheep',
  'sloth', 'snail', 'sparrow', 'squid', 'squirrel', 'starling', 'stork', 'swan',
  'tapir', 'tiger', 'toad', 'toucan', 'trout', 'turtle', 'walrus', 'weasel',
  'whale', 'wolf', 'wombat', 'wren', 'yak', 'zebra'
];

function getRandomBytes(buf) {
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    return globalThis.crypto.getRandomValues(buf);
  }
  for (let i = 0; i < buf.length; i++) {
    buf[i] = Math.floor(Math.random() * 256);
  }
  return buf;
}

function pick(arr) {
  const bytes = getRandomBytes(new Uint32Array(1));
  return arr[bytes[0] % arr.length];
}

export function generateSlug(extraSuffix = false) {
  const base = `${pick(ADJECTIVES)}-${pick(NOUNS_A)}-${pick(NOUNS_B)}`;
  if (!extraSuffix) return base;
  const bytes = getRandomBytes(new Uint16Array(1));
  return `${base}-${(bytes[0] % 90) + 10}`;
}

export function generateToken() {
  const bytes = getRandomBytes(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateOptionId() {
  const bytes = getRandomBytes(new Uint8Array(6));
  return Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 8);
}
