/**
 * Original passages for grades 1 to 5, written for Readsight.
 * Each has key ideas for scoring the retell and two questions
 * (one literal, one inference). Keywords are matched by word stem.
 */
export type Genre = 'fiction' | 'nonfiction' | 'biography' | 'folktale' | 'poetry';

export const GENRES: Record<Genre, { label: string; emoji: string }> = {
  fiction: { label: 'Fiction', emoji: '📖' },
  nonfiction: { label: 'Nonfiction', emoji: '🔬' },
  biography: { label: 'Biography', emoji: '🌟' },
  folktale: { label: 'Folktales and fables', emoji: '🦊' },
  poetry: { label: 'Poetry', emoji: '🎵' },
};

/** What a question checks: the big idea, a word's meaning, a detail in the text, or reading between the lines. */
export type ChoiceKind = 'main' | 'vocab' | 'literal' | 'inference';
export interface ChoiceQuestion { id: string; kind: ChoiceKind; prompt: string; answer: string; wrong: string[] }

export interface Passage {
  id: string;
  title: string;
  grade: 1 | 2 | 3 | 4 | 5;
  genre: Genre;
  text: string;
  keyIdeas: { id: string; text: string; main?: boolean; keywords: string[] }[];
  questions: { id: string; kind: 'literal' | 'inference'; prompt: string; accept: string[]; /** a good answer, shown to the child afterwards */ model?: string }[];
  /** Multiple-choice questions, answered with a tap. */
  choices?: ChoiceQuestion[];
}

import { MORE_PASSAGES } from './morePassages';
import { LIBRARY } from './library';
import { CHECKS } from './checks';
import { customPassages } from '../lib/customPassages';

const CORE_PASSAGES: Passage[] = [
  {
    id: 'garden',
    title: 'The Garden on Elm Street',
    grade: 2,
    genre: 'fiction',
    text:
      'There was an empty lot at the end of Elm Street. It was full of weeds and old cans. ' +
      'Nia and her grandpa looked at it every day on the way to the bus. ' +
      '"We could make something good here," Grandpa said. ' +
      'On Saturday, they came back with rakes, bags, and a box of seeds. ' +
      'They pulled weeds and picked up trash until their arms were tired. ' +
      'Soon the neighbors came out to help. Mr. Lee brought a hose. ' +
      'The twins from next door dug holes for the plants. ' +
      'By the end of the summer, the lot was green. There were tomatoes, beans, and tall yellow sunflowers. ' +
      'Nia picked a red tomato and gave it to her grandpa. ' +
      '"You were right," she said. "We made something good."',
    keyIdeas: [
      { id: 'lot', text: 'There was an empty, messy lot', keywords: ['empty', 'lot', 'weed', 'trash', 'can', 'messy', 'dirty'] },
      { id: 'clean', text: 'Nia and Grandpa cleaned it up and planted seeds', main: true, keywords: ['clean', 'pull weed', 'pick up', 'plant', 'seed', 'garden', 'rake'] },
      { id: 'neighbors', text: 'The neighbors helped', keywords: ['neighbor', 'help', 'mr lee', 'twin', 'everyone', 'people'] },
      { id: 'grew', text: 'By summer it was a garden full of food and flowers', keywords: ['tomato', 'bean', 'sunflower', 'flower', 'green', 'grew', 'grow', 'vegetable'] },
      { id: 'good', text: 'They made something good together', keywords: ['something good', 'right', 'proud', 'together', 'happy'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did Mr. Lee bring to help?', accept: ['hose', 'water'] },
      { id: 'q2', kind: 'inference', prompt: 'Why do you think the neighbors came out to help?', accept: ['want', 'help', 'nice', 'saw', 'better', 'good', 'kind', 'together', 'neighborhood', 'pretty'] },
    ],
  },
  {
    id: 'bees',
    title: 'How Bees Make Honey',
    grade: 3,
    genre: 'nonfiction',
    text:
      'Honey bees are busy insects. They live together in a home called a hive. ' +
      'A single hive can have thousands of bees, and each bee has a job. ' +
      'Worker bees fly from flower to flower looking for a sweet liquid called nectar. ' +
      'They suck up the nectar with a long tongue and carry it back to the hive. ' +
      'Inside the hive, the bees pass the nectar from one bee to another. ' +
      'Then they store it in small wax rooms called cells. ' +
      'The bees fan their wings over the cells to dry the nectar out. ' +
      'As the water leaves, the nectar slowly turns thick and sticky. Now it is honey! ' +
      'The bees seal each cell with wax and save the honey to eat in the winter, ' +
      'when there are no flowers to visit.',
    keyIdeas: [
      { id: 'hive', text: 'Bees live together in a hive and each has a job', keywords: ['hive', 'live together', 'job', 'thousand'] },
      { id: 'nectar', text: 'Worker bees collect nectar from flowers', main: true, keywords: ['nectar', 'flower', 'collect', 'suck', 'sweet'] },
      { id: 'store', text: 'They store the nectar in wax cells', keywords: ['cell', 'wax', 'store', 'room', 'put'] },
      { id: 'dry', text: 'They fan it with their wings until it turns into honey', main: true, keywords: ['fan', 'wing', 'dry', 'thick', 'sticky', 'turn into honey', 'become honey', 'make honey'] },
      { id: 'winter', text: 'They save the honey to eat in winter', keywords: ['winter', 'save', 'eat', 'food', 'cold'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What is the sweet liquid that bees get from flowers?', accept: ['nectar'] },
      { id: 'q2', kind: 'inference', prompt: 'Why do bees need to save honey for the winter?', accept: ['no flower', 'flower', 'cold', 'food', 'hungry', 'eat', 'nothing'] },
    ],
  },
  {
    id: 'snow-day',
    title: 'The Big Snow Day',
    grade: 2,
    genre: 'fiction',
    text:
      'When Jalen woke up, the window was white. Snow was falling fast and the street was quiet. ' +
      'Mom came in smiling. "No school today," she said. "It is a snow day!" ' +
      'Jalen put on his boots, his coat, and his warm hat. ' +
      'He ran outside and fell back into the soft snow to make an angel. ' +
      'Then he saw Mrs. Brown next door. She was trying to dig out her car, but she was slow. ' +
      'Jalen got his shovel. He scooped and pushed until his cheeks were red. ' +
      'Mrs. Brown thanked him and gave him a cup of hot cocoa. ' +
      'Jalen thought that helping was even more fun than the snow angel.',
    keyIdeas: [
      { id: 'snow', text: 'It snowed and there was no school', main: true, keywords: ['snow day', 'no school', 'snow', 'school'] },
      { id: 'play', text: 'Jalen played outside and made a snow angel', keywords: ['angel', 'play', 'outside', 'boot', 'coat'] },
      { id: 'neighbor', text: 'His neighbor Mrs. Brown needed help with her car', keywords: ['mrs brown', 'neighbor', 'car', 'lady', 'dig'] },
      { id: 'shovel', text: 'Jalen shoveled the snow for her', main: true, keywords: ['shovel', 'help', 'dig', 'scoop'] },
      { id: 'cocoa', text: 'She gave him hot cocoa and he felt happy helping', keywords: ['cocoa', 'hot chocolate', 'thank', 'fun', 'happy'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did Mrs. Brown give Jalen?', accept: ['cocoa', 'hot chocolate', 'chocolate', 'drink'] },
      { id: 'q2', kind: 'inference', prompt: 'Why did Jalen think helping was more fun than the snow angel?', accept: ['felt good', 'good', 'happy', 'nice', 'help', 'thank', 'kind', 'cocoa'] },
    ],
  },
  {
    id: 'belle-isle',
    title: 'A Day at Belle Isle',
    grade: 3,
    genre: 'fiction',
    text:
      'Every summer, Amir\'s class takes a trip to Belle Isle, a park on an island in the Detroit River. ' +
      'This year, Amir was nervous because he did not like big crowds. ' +
      'His teacher, Ms. Rivera, gave him a job. "You can be our map reader," she said. ' +
      'Amir held the map and led the class across the bridge. ' +
      'First, they visited the aquarium, where they saw fish with bright stripes and a slow, sleepy turtle. ' +
      'Next, they walked through the glass greenhouse, which was warm and smelled like wet leaves. ' +
      'At lunch, they sat by the water and watched a giant ship go by. ' +
      'On the bus ride home, Amir smiled. He had been so busy reading the map that he forgot to be nervous.',
    keyIdeas: [
      { id: 'trip', text: 'Amir\'s class went on a trip to Belle Isle', keywords: ['belle isle', 'trip', 'park', 'island', 'field trip'] },
      { id: 'nervous', text: 'Amir was nervous about crowds', main: true, keywords: ['nervous', 'scared', 'crowd', 'worried', 'afraid'] },
      { id: 'map', text: 'His teacher made him the map reader', main: true, keywords: ['map', 'job', 'lead', 'teacher'] },
      { id: 'saw', text: 'They saw the aquarium, greenhouse, and a big ship', keywords: ['aquarium', 'fish', 'turtle', 'greenhouse', 'ship', 'boat', 'plant'] },
      { id: 'forgot', text: 'Being busy helped him forget to be nervous', keywords: ['forgot', 'not nervous', 'busy', 'smile', 'happy'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What job did Ms. Rivera give Amir?', accept: ['map'] },
      { id: 'q2', kind: 'inference', prompt: 'Why do you think Ms. Rivera gave Amir a job?', accept: ['nervous', 'scared', 'help', 'busy', 'forget', 'worried', 'feel better', 'calm', 'brave'] },
    ],
  },
  {
    id: 'pancakes',
    title: 'Saturday Pancakes',
    grade: 2,
    genre: 'fiction',
    text:
      'Every Saturday, Dad makes pancakes. This week, Lily wanted to help. ' +
      'Dad gave her a big bowl. She cracked two eggs and only a little bit of shell fell in. ' +
      'She poured in the milk and the flour and stirred and stirred until the lumps were gone. ' +
      'Dad heated the pan. Lily watched the first pancake bubble. ' +
      '"When the bubbles pop, it is time to flip," Dad said. ' +
      'Lily flipped it, but it landed on the floor! Their dog, Biscuit, gobbled it up. ' +
      'Lily felt bad, but Dad laughed. "That one was for Biscuit," he said. ' +
      'Lily tried again, and the next pancake landed right back in the pan.',
    keyIdeas: [
      { id: 'help', text: 'Lily helped Dad make pancakes', main: true, keywords: ['pancake', 'help', 'cook', 'make'] },
      { id: 'mix', text: 'She mixed eggs, milk, and flour', keywords: ['egg', 'milk', 'flour', 'stir', 'mix', 'bowl'] },
      { id: 'flip', text: 'She flipped a pancake and it fell on the floor', main: true, keywords: ['flip', 'floor', 'fell', 'drop'] },
      { id: 'dog', text: 'The dog ate it', keywords: ['dog', 'biscuit', 'ate', 'eat', 'gobble'] },
      { id: 'again', text: 'She tried again and did it right', keywords: ['try again', 'again', 'next', 'pan', 'right'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'Who ate the pancake that fell?', accept: ['dog', 'biscuit'] },
      { id: 'q2', kind: 'inference', prompt: 'How did Dad help Lily feel better?', accept: ['laugh', 'joke', 'funny', 'biscuit', 'okay', 'ok', 'not mad', 'nice'] },
    ],
  },
  {
    id: 'cars',
    title: 'The Motor City',
    grade: 3,
    genre: 'nonfiction',
    text:
      'Detroit is often called the Motor City. Long ago, most people traveled by horse or by train. ' +
      'In the early 1900s, car makers in Detroit found a faster way to build cars. ' +
      'Instead of one worker building a whole car, each worker did one small job. ' +
      'The cars moved past the workers on a long belt called an assembly line. ' +
      'This made cars quicker and cheaper to build, so more families could buy them. ' +
      'Thousands of people moved to Detroit to work in the car factories. ' +
      'The city grew bigger and bigger. ' +
      'Today, Detroit still builds cars, and people there are working on new ideas, ' +
      'like cars that run on electricity instead of gas.',
    keyIdeas: [
      { id: 'name', text: 'Detroit is called the Motor City because of cars', main: true, keywords: ['motor city', 'car', 'detroit'] },
      { id: 'line', text: 'Workers each did one job on an assembly line', main: true, keywords: ['assembly line', 'belt', 'one job', 'worker', 'line'] },
      { id: 'cheap', text: 'Cars became faster and cheaper to build', keywords: ['cheap', 'faster', 'quick', 'more families', 'buy', 'cost'] },
      { id: 'grew', text: 'People moved to Detroit and the city grew', keywords: ['moved', 'grew', 'grow', 'factory', 'job', 'thousand'] },
      { id: 'today', text: 'Today Detroit is working on electric cars', keywords: ['electric', 'electricity', 'today', 'new idea', 'gas'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What is the long belt that moves cars past workers called?', accept: ['assembly line', 'assembly', 'line'] },
      { id: 'q2', kind: 'inference', prompt: 'Why did so many people move to Detroit?', accept: ['job', 'work', 'factory', 'money', 'car'] },
    ],
  },
];

/** All passages, sorted by grade then title. */
export const PASSAGES: Passage[] = [...CORE_PASSAGES, ...MORE_PASSAGES, ...LIBRARY].map((p): Passage => {
  const check = CHECKS[p.id];
  return check ? { ...p, choices: check.choices, questions: p.questions.map((q, i) => ({ ...q, model: check.modelAnswers[i] })) } : p;
}).sort((a, b) => a.grade - b.grade || a.title.localeCompare(b.title));

export function wordCount(p: Passage): number {
  return p.text.split(/\s+/).filter(Boolean).length;
}

/** Built-in passages plus the ones added in this browser by a teacher, tutor or parent. */
export function allPassages(): Passage[] {
  return [...PASSAGES, ...customPassages()];
}

export function isCustom(p: Passage): boolean {
  return (p as { custom?: boolean }).custom === true;
}

export function passageById(id: string): Passage | undefined {
  return PASSAGES.find((p) => p.id === id) ?? customPassages().find((p) => p.id === id);
}
