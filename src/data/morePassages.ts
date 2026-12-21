/**
 * More original passages so every grade from 1 to 5 has several to choose
 * from, across genres. Folktales are original retellings of traditional
 * public-domain tales. Biographies use well-documented facts only.
 */
import type { Passage } from './passages';

export const MORE_PASSAGES: Passage[] = [
  // ---------- Grade 1 ----------
  {
    id: 'pip-pup', title: 'Pip the Pup', grade: 1, genre: 'fiction',
    text:
      'Pip is a little pup. He likes to run and dig. ' +
      'One day Pip saw a red ball in the mud. He dug and dug. ' +
      'Pip got the ball, but now he was a mud pup! ' +
      'Sam got a tub of water. "In you go, Pip," said Sam. ' +
      'Pip did not like the tub. He jumped out and shook. ' +
      'Now Sam was wet too! Sam and Pip sat in the sun to get dry.',
    keyIdeas: [
      { id: 'dig', text: 'Pip dug in the mud for a ball', main: true, keywords: ['dig', 'dug', 'ball', 'mud'] },
      { id: 'muddy', text: 'Pip got muddy', keywords: ['mud pup', 'muddy', 'dirty', 'mud'] },
      { id: 'tub', text: 'Sam gave Pip a bath in a tub', keywords: ['tub', 'bath', 'water', 'wash'] },
      { id: 'shook', text: 'Pip shook and got Sam wet', main: true, keywords: ['shook', 'shake', 'wet', 'jump out'] },
      { id: 'sun', text: 'They sat in the sun to dry', keywords: ['sun', 'dry'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did Pip find in the mud?', accept: ['ball'] },
      { id: 'q2', kind: 'inference', prompt: 'How do you think Pip felt about the bath?', accept: ['not like', 'didn\'t like', 'mad', 'sad', 'scared', 'hate', 'upset', 'no'] },
    ],
  },
  {
    id: 'frogs', title: 'Frogs Grow Up', grade: 1, genre: 'nonfiction',
    text:
      'A frog starts as a tiny egg in a pond. ' +
      'The egg hatches into a tadpole. A tadpole has a long tail. It swims like a fish. ' +
      'Then the tadpole grows back legs. Next it grows front legs. ' +
      'Its tail gets smaller and smaller. ' +
      'At last it is a frog! The frog can hop on land and swim in the pond. ' +
      'It eats bugs with its long, sticky tongue.',
    keyIdeas: [
      { id: 'egg', text: 'A frog starts as an egg', keywords: ['egg'] },
      { id: 'tadpole', text: 'The egg becomes a tadpole with a tail', main: true, keywords: ['tadpole', 'tail', 'swim'] },
      { id: 'legs', text: 'It grows legs and its tail shrinks', main: true, keywords: ['leg', 'smaller', 'shrink', 'grow'] },
      { id: 'frog', text: 'It becomes a frog that hops and swims', keywords: ['hop', 'frog', 'land'] },
      { id: 'bugs', text: 'Frogs eat bugs with their tongue', keywords: ['bug', 'tongue', 'eat', 'sticky'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What does an egg hatch into?', accept: ['tadpole'] },
      { id: 'q2', kind: 'inference', prompt: 'Why does a tadpole need a long tail?', accept: ['swim', 'move', 'water'] },
    ],
  },
  {
    id: 'red-hen', title: 'The Little Red Hen', grade: 1, genre: 'folktale',
    text:
      'The Little Red Hen found some seeds. "Who will help me plant them?" she asked. ' +
      '"Not I," said the cat. "Not I," said the dog. "Not I," said the pig. ' +
      'So she planted them herself. The seeds grew into tall wheat. ' +
      '"Who will help me make bread?" she asked. "Not I," they all said. ' +
      'So she made the bread herself. It smelled so good! ' +
      '"Who will help me eat the bread?" she asked. "I will!" said the cat, the dog, and the pig. ' +
      '"No," said the hen. "I did the work, so I will eat it." And she did.',
    keyIdeas: [
      { id: 'ask', text: 'The hen asked the animals for help', keywords: ['help', 'ask'] },
      { id: 'no', text: 'Nobody would help her', main: true, keywords: ['not i', 'no one', 'nobody', 'wouldn\'t', 'didn\'t help', 'lazy'] },
      { id: 'herself', text: 'She planted the seeds and made bread by herself', keywords: ['herself', 'plant', 'seed', 'bread', 'wheat', 'by herself'] },
      { id: 'eat', text: 'Everyone wanted to eat the bread', keywords: ['eat', 'wanted', 'i will'] },
      { id: 'lesson', text: 'She ate it herself because she did the work', main: true, keywords: ['did the work', 'she ate', 'herself', 'work', 'no'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did the hen make from the wheat?', accept: ['bread'] },
      { id: 'q2', kind: 'inference', prompt: 'Why did the hen eat the bread by herself?', accept: ['work', 'help', 'nobody', 'no one', 'didn\'t help', 'lazy'] },
    ],
  },
  {
    id: 'rain-roof', title: 'Rain on the Roof', grade: 1, genre: 'poetry',
    text:
      'Tap, tap, tap, the rain is here. ' +
      'It drips on the roof and the window, too. ' +
      'Splish, splash, splish, I jump in a puddle. ' +
      'My boots are red and my coat is blue. ' +
      'The clouds are gray, the grass is wet. ' +
      'The worms come up to say hello. ' +
      'Then out comes the sun, and look up high! ' +
      'The sky has a big rainbow.',
    keyIdeas: [
      { id: 'rain', text: 'It is raining', main: true, keywords: ['rain', 'drip', 'tap'] },
      { id: 'puddle', text: 'The child jumps in puddles in boots and a coat', keywords: ['puddle', 'jump', 'boot', 'coat', 'splash'] },
      { id: 'worms', text: 'Worms come up', keywords: ['worm'] },
      { id: 'sun', text: 'The sun comes out', keywords: ['sun'] },
      { id: 'rainbow', text: 'There is a rainbow', main: true, keywords: ['rainbow'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did the child see in the sky at the end?', accept: ['rainbow'] },
      { id: 'q2', kind: 'inference', prompt: 'Does the child like the rain? How do you know?', accept: ['yes', 'jump', 'puddle', 'fun', 'happy', 'like', 'splash'] },
    ],
  },

  // ---------- Grade 2 ----------
  {
    id: 'lion-mouse', title: 'The Lion and the Mouse', grade: 2, genre: 'folktale',
    text:
      'A lion was sleeping in the sun when a little mouse ran across his nose. ' +
      'The lion woke up and caught the mouse in his big paw. ' +
      '"Please let me go," squeaked the mouse. "Someday I will help you." ' +
      'The lion laughed. "How could a tiny mouse ever help me?" But he let the mouse go. ' +
      'A few days later, the lion was caught in a hunter\'s net. ' +
      'He roared and pulled, but he could not get free. ' +
      'The mouse heard him and came running. She chewed and chewed on the ropes until the lion was free. ' +
      '"You were right," said the lion. "Even a small friend can be a big help."',
    keyIdeas: [
      { id: 'caught', text: 'The lion caught the mouse', keywords: ['caught', 'paw', 'catch', 'woke'] },
      { id: 'letgo', text: 'The lion let the mouse go', keywords: ['let go', 'let her go', 'free', 'laugh'] },
      { id: 'net', text: 'The lion got trapped in a net', main: true, keywords: ['net', 'trap', 'hunter', 'stuck'] },
      { id: 'chew', text: 'The mouse chewed the ropes and saved him', main: true, keywords: ['chew', 'rope', 'save', 'help', 'bite'] },
      { id: 'lesson', text: 'Small friends can be a big help', keywords: ['small', 'little', 'friend', 'big help'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'How did the mouse free the lion?', accept: ['chew', 'bite', 'rope'] },
      { id: 'q2', kind: 'inference', prompt: 'Why did the lion laugh at the mouse at first?', accept: ['small', 'tiny', 'little', 'couldn\'t help', 'big'] },
    ],
  },
  {
    id: 'leaves', title: 'Why Leaves Change Color', grade: 2, genre: 'nonfiction',
    text:
      'In summer, most leaves are green. They are green because they are full of something called chlorophyll. ' +
      'Chlorophyll helps a tree use sunlight to make its food. ' +
      'In the fall, the days get shorter and colder. There is less sunlight, so the tree stops making as much food. ' +
      'The green chlorophyll starts to fade. ' +
      'Then we can see yellow and orange colors that were hiding in the leaves all along. ' +
      'Some trees also make new red colors in the fall. ' +
      'Soon the leaves dry up and fall to the ground. The tree rests all winter. ' +
      'In spring, it grows new green leaves again.',
    keyIdeas: [
      { id: 'green', text: 'Leaves are green because of chlorophyll', main: true, keywords: ['chlorophyll', 'green'] },
      { id: 'food', text: 'Chlorophyll helps trees make food from sunlight', keywords: ['food', 'sunlight', 'sun'] },
      { id: 'fall', text: 'In fall there is less sunlight and the green fades', main: true, keywords: ['fall', 'fade', 'less sun', 'shorter', 'cold'] },
      { id: 'colors', text: 'Yellow, orange and red colors show', keywords: ['yellow', 'orange', 'red', 'color'] },
      { id: 'cycle', text: 'Leaves fall, the tree rests, and new leaves grow in spring', keywords: ['spring', 'rest', 'winter', 'new leaves', 'fall to the ground'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What makes leaves green?', accept: ['chlorophyll'] },
      { id: 'q2', kind: 'inference', prompt: 'Why do you think trees rest in winter?', accept: ['no leaves', 'cold', 'less sun', 'no sun', 'can\'t make food', 'food'] },
    ],
  },

  // ---------- Grade 3 ----------
  {
    id: 'mae-jemison', title: 'Mae Jemison Reaches for the Stars', grade: 3, genre: 'biography',
    text:
      'When Mae Jemison was a little girl in Chicago, she loved to look up at the stars. ' +
      'She told her teachers she wanted to be a scientist. Some people did not believe her, but Mae kept learning. ' +
      'She studied science in college and then became a doctor. ' +
      'She worked as a doctor in West Africa with the Peace Corps, helping people get the care they needed. ' +
      'But Mae never forgot the stars. She applied to become an astronaut, and NASA chose her. ' +
      'In 1992, Mae flew into space on the space shuttle Endeavour. ' +
      'She was the first African American woman to travel to space. ' +
      'Today she encourages young people to follow their dreams, even when others doubt them.',
    keyIdeas: [
      { id: 'stars', text: 'Mae loved the stars as a girl', keywords: ['star', 'little girl', 'chicago', 'loved'] },
      { id: 'doubt', text: 'Some people did not believe her, but she kept learning', keywords: ['believe', 'doubt', 'kept learning', 'didn\'t think'] },
      { id: 'doctor', text: 'She became a doctor and helped people in Africa', keywords: ['doctor', 'africa', 'peace corps', 'help people', 'college'] },
      { id: 'space', text: 'NASA chose her and she flew to space in 1992', main: true, keywords: ['space', 'astronaut', 'nasa', 'shuttle', 'endeavour', '1992'] },
      { id: 'first', text: 'She was the first African American woman in space', main: true, keywords: ['first', 'african american', 'black woman'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What job did Mae have before she became an astronaut?', accept: ['doctor'] },
      { id: 'q2', kind: 'inference', prompt: 'What lesson does Mae\'s life teach?', accept: ['dream', 'never give up', 'don\'t give up', 'keep', 'believe', 'try', 'hard work', 'anything'] },
    ],
  },
  {
    id: 'city-bus', title: 'Riding the City Bus', grade: 3, genre: 'poetry',
    text:
      'The city bus comes rumbling by, with windows big and wide. ' +
      'I drop my coins and find a seat, and Grandma sits beside. ' +
      'We pass the bakery on the corner, sweet bread in a row. ' +
      'We pass the park with basketball, and kids who shout hello. ' +
      'A baby giggles in the back, a man reads his book. ' +
      'Each stop a different story starts, if you just stop and look. ' +
      'A girl in a soccer jersey hums a song I almost know. ' +
      'The driver waves to every friend she passes, fast or slow. ' +
      'The doors fold open, people go, and others climb aboard. ' +
      'The bus is like a little town that rolls along the road.',
    keyIdeas: [
      { id: 'ride', text: 'The speaker rides the bus with Grandma', main: true, keywords: ['bus', 'grandma', 'ride', 'seat'] },
      { id: 'places', text: 'They pass a bakery and a park', keywords: ['bakery', 'bread', 'park', 'basketball'] },
      { id: 'people', text: 'Different people are on the bus', keywords: ['baby', 'man', 'book', 'people', 'kids'] },
      { id: 'stories', text: 'Every stop has a story if you look', keywords: ['story', 'look', 'stop'] },
      { id: 'town', text: 'The bus is like a little town', main: true, keywords: ['town', 'like a little town', 'community'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'Who rides the bus with the speaker?', accept: ['grandma', 'grandmother'] },
      { id: 'q2', kind: 'inference', prompt: 'Why does the poet say the bus is like a little town?', accept: ['people', 'lots of', 'many', 'everyone', 'together', 'different', 'neighbor'] },
    ],
  },

  // ---------- Grade 4 ----------
  {
    id: 'science-fair', title: 'The Science Fair Mix-Up', grade: 4, genre: 'fiction',
    text:
      'Maya had worked on her science fair project for three weeks. She wanted to find out which kind of soil helped bean plants grow tallest. ' +
      'Every afternoon she measured her six plants and wrote the numbers in her notebook. ' +
      'On the morning of the fair, Maya opened her notebook and gasped. Her little brother had spilled juice all over the pages, and half the numbers were blurry purple smudges. ' +
      'At first she wanted to cry. Then she remembered something her teacher always said: "A good scientist can repeat an experiment." ' +
      'Maya still had her plants. She grabbed a ruler and measured each one again, carefully writing the new numbers on a clean chart. ' +
      'At the fair, a judge asked why her chart was handwritten that morning. Maya explained what happened and how she fixed it. ' +
      'The judge smiled. "Solving problems is what scientists do every day." ' +
      'Maya did not win first place, but she earned a ribbon for "Best Scientific Thinking," and she was proud of it.',
    keyIdeas: [
      { id: 'project', text: 'Maya tested which soil helped bean plants grow tallest', keywords: ['soil', 'bean', 'plant', 'project', 'science fair'] },
      { id: 'spill', text: 'Her brother spilled juice on her notebook and ruined the numbers', main: true, keywords: ['spill', 'juice', 'brother', 'notebook', 'ruin', 'smudge'] },
      { id: 'remeasure', text: 'She measured the plants again and made a new chart', main: true, keywords: ['measure', 'again', 'new chart', 'ruler', 'redo', 'repeat'] },
      { id: 'judge', text: 'She explained what happened to the judge', keywords: ['judge', 'explain', 'told'] },
      { id: 'ribbon', text: 'She won a ribbon for scientific thinking and felt proud', keywords: ['ribbon', 'proud', 'best scientific thinking', 'won', 'award'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What happened to Maya\'s notebook?', accept: ['juice', 'spill', 'brother', 'smudge', 'ruin'] },
      { id: 'q2', kind: 'inference', prompt: 'Why did the judge give Maya a special ribbon even though her chart was new?', accept: ['solve', 'problem', 'fix', 'didn\'t give up', 'scientist', 'measure again', 'honest', 'repeat'] },
    ],
  },
  {
    id: 'water-cycle', title: 'The Never-Ending Water Cycle', grade: 4, genre: 'nonfiction',
    text:
      'The water you drink today may once have been part of a dinosaur\'s drink, a glacier, or a thunderstorm. ' +
      'That is because Earth keeps using the same water over and over in a path called the water cycle. ' +
      'First, the sun heats water in oceans, lakes, and rivers. The warm water turns into an invisible gas called water vapor and rises into the air. This is called evaporation. ' +
      'High in the sky, the air is cooler. The water vapor cools and turns back into tiny drops of liquid that gather to form clouds. This is called condensation. ' +
      'When the drops in a cloud grow too heavy, they fall to the ground as rain, snow, sleet, or hail. This is called precipitation. ' +
      'The water then collects in oceans, lakes, rivers, and underground, where it waits to be warmed by the sun again. ' +
      'Because of the water cycle, Earth does not run out of water, but we still need to keep it clean.',
    keyIdeas: [
      { id: 'same', text: 'Earth uses the same water over and over', main: true, keywords: ['same water', 'over and over', 'cycle', 'reuse', 'dinosaur'] },
      { id: 'evap', text: 'The sun heats water and it rises as vapor (evaporation)', keywords: ['evaporat', 'vapor', 'heat', 'rise'] },
      { id: 'cond', text: 'Vapor cools and forms clouds (condensation)', keywords: ['condensation', 'cloud', 'cool'] },
      { id: 'precip', text: 'Water falls as rain or snow (precipitation)', keywords: ['precipitation', 'rain', 'snow', 'fall'] },
      { id: 'collect', text: 'Water collects and the cycle repeats', keywords: ['collect', 'ocean', 'lake', 'again', 'repeat'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What is it called when water vapor cools and forms clouds?', accept: ['condensation', 'condense'] },
      { id: 'q2', kind: 'inference', prompt: 'If Earth never runs out of water, why do we still need to keep it clean?', accept: ['dirty', 'pollut', 'drink', 'sick', 'clean', 'same water', 'healthy'] },
    ],
  },
  {
    id: 'wilma-rudolph', title: 'Wilma Rudolph: The Fastest Woman in the World', grade: 4, genre: 'biography',
    text:
      'Wilma Rudolph was born in Tennessee in 1940. She was often sick as a child, and when she was young she got polio, a disease that weakened her left leg. ' +
      'Doctors said she might never walk normally. She had to wear a heavy metal brace on her leg. ' +
      'But Wilma\'s family did not give up. Her mother took her to a hospital many miles away for treatment, and her brothers and sisters took turns rubbing her leg every day. ' +
      'Wilma worked hard on her exercises. By the time she was about twelve years old, she could walk without the brace. ' +
      'Then she started to run, and she was fast. In high school she became a basketball and track star. ' +
      'At the 1960 Olympics in Rome, Wilma won three gold medals in running races. People called her the fastest woman in the world. ' +
      'Wilma later became a teacher and coach, helping young athletes believe in themselves the way her family had believed in her.',
    keyIdeas: [
      { id: 'polio', text: 'Wilma got polio and had to wear a leg brace', main: true, keywords: ['polio', 'brace', 'sick', 'leg', 'couldn\'t walk'] },
      { id: 'family', text: 'Her family helped her every day', keywords: ['family', 'mother', 'brother', 'sister', 'rub', 'help'] },
      { id: 'walk', text: 'She worked hard and learned to walk without the brace', keywords: ['walk', 'without the brace', 'exercise', 'work hard'] },
      { id: 'olympics', text: 'She won three gold medals at the 1960 Olympics', main: true, keywords: ['olympic', 'gold', 'medal', 'won', 'fastest', 'race'] },
      { id: 'coach', text: 'She became a teacher and coach who helped others', keywords: ['coach', 'teacher', 'help', 'young'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'How many gold medals did Wilma win in 1960?', accept: ['three', '3'] },
      { id: 'q2', kind: 'inference', prompt: 'How did Wilma\'s family help her become a champion?', accept: ['rub', 'leg', 'hospital', 'believe', 'never give up', 'didn\'t give up', 'help', 'support'] },
    ],
  },
  {
    id: 'anansi', title: 'Anansi and the Pot of Wisdom', grade: 4, genre: 'folktale',
    text:
      'Long ago, in a story told in West Africa, Anansi the spider decided he wanted to be the wisest creature in the world. ' +
      'He gathered every bit of wisdom he could find and stuffed it into a large clay pot. ' +
      '"If I keep all the wisdom for myself, everyone will have to come to me for answers," he thought. ' +
      'Anansi decided to hide the pot at the top of a tall tree. He tied the pot to his belly and began to climb, but the pot kept bumping against the trunk, and he kept slipping down. ' +
      'His young son watched from below. "Father," he called, "why not tie the pot to your back? Then you could climb easily." ' +
      'Anansi stopped. His son was right. He had all the wisdom in the world in his pot, yet a child had thought of something he had not. ' +
      'Anansi was so surprised that he dropped the pot. It shattered, and the wisdom blew away on the wind to every corner of the world. ' +
      'That is why, the story says, everyone has a little wisdom, and no one has it all.',
    keyIdeas: [
      { id: 'greedy', text: 'Anansi wanted to keep all the wisdom for himself', main: true, keywords: ['wisdom', 'wise', 'keep', 'all', 'himself', 'greedy'] },
      { id: 'pot', text: 'He put the wisdom in a pot', keywords: ['pot', 'clay'] },
      { id: 'climb', text: 'He tried to climb a tree with the pot on his front but kept slipping', keywords: ['climb', 'tree', 'slip', 'belly', 'hide'] },
      { id: 'son', text: 'His son told him to tie it to his back', main: true, keywords: ['son', 'back', 'child', 'kid'] },
      { id: 'shatter', text: 'The pot broke and wisdom spread to everyone', keywords: ['broke', 'break', 'shatter', 'drop', 'everyone', 'blew', 'spread', 'wind'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'Where did Anansi try to hide the pot?', accept: ['tree', 'top'] },
      { id: 'q2', kind: 'inference', prompt: 'What lesson does this story teach?', accept: ['no one', 'nobody', 'everyone', 'share', 'all', 'learn from', 'anyone', 'greedy', 'little wisdom', 'kid', 'child'] },
    ],
  },

  // ---------- Grade 5 ----------
  {
    id: 'robotics', title: 'The Robot That Wouldn\'t Turn', grade: 5, genre: 'fiction',
    text:
      'Two days before the regional robotics competition, the Lincoln Lynx team had a serious problem: their robot would drive perfectly straight, but every time it tried to turn left, it spun in a complete circle. ' +
      'Darius, who had written most of the code, was certain the motors were broken. Priya, who had built the wheels, was just as certain it was a programming error. ' +
      'For an entire afternoon they argued, each trying to prove the other wrong, and the robot sat on the table doing nothing at all. ' +
      'Finally their coach, Ms. Okafor, set a notebook between them. "Stop guessing," she said. "Change one thing at a time and write down what happens." ' +
      'Reluctantly, they agreed. First they swapped in a new motor; the robot still spun. Then they ran the old code on a test robot; it turned perfectly. ' +
      'The problem was neither the motors nor the code. A loose wire on the left side lost contact whenever the robot leaned into a turn. ' +
      'It took ten minutes to fix. At the competition, the Lynx finished fourth, but the judges gave them the award for teamwork after hearing how they had solved the problem. ' +
      'Darius and Priya agreed they had learned something more valuable than how to build a robot.',
    keyIdeas: [
      { id: 'problem', text: 'The team\'s robot spun in circles instead of turning', main: true, keywords: ['spin', 'circle', 'turn', 'robot', 'problem'] },
      { id: 'argue', text: 'Darius and Priya argued and blamed different causes', keywords: ['argue', 'blame', 'motor', 'code', 'fight', 'disagree'] },
      { id: 'method', text: 'Their coach told them to change one thing at a time and write it down', main: true, keywords: ['one thing at a time', 'one at a time', 'notebook', 'write', 'coach', 'test'] },
      { id: 'wire', text: 'They found a loose wire', keywords: ['wire', 'loose'] },
      { id: 'award', text: 'They won a teamwork award and learned a lesson', keywords: ['teamwork', 'award', 'fourth', 'learn', 'work together'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What was actually causing the robot to spin?', accept: ['wire', 'loose'] },
      { id: 'q2', kind: 'inference', prompt: 'What did Darius and Priya learn that was "more valuable than how to build a robot"?', accept: ['teamwork', 'work together', 'listen', 'one thing at a time', 'test', 'stop arguing', 'don\'t argue', 'cooperat', 'problem'] },
    ],
  },
  {
    id: 'volcanoes', title: 'Inside a Volcano', grade: 5, genre: 'nonfiction',
    text:
      'Deep beneath Earth\'s surface, temperatures are so high that some rock melts into a thick, glowing liquid called magma. ' +
      'Because magma is lighter than the solid rock around it, it slowly rises, collecting in underground pockets called magma chambers. ' +
      'Magma contains gases, such as water vapor and carbon dioxide, that are trapped under enormous pressure, a bit like the bubbles in a shaken bottle of soda. ' +
      'When the pressure becomes too great, the magma forces its way up through cracks and bursts out of the ground. This is a volcanic eruption. ' +
      'Once magma reaches the surface, scientists call it lava. Some eruptions are gentle, with lava oozing out in slow rivers. Others are explosive, blasting ash and rock miles into the sky. ' +
      'Many of the world\'s volcanoes form a huge horseshoe around the Pacific Ocean known as the Ring of Fire, where giant plates of Earth\'s crust meet and grind together. ' +
      'Although eruptions can be dangerous, volcanoes also build new land. The Hawaiian Islands, for example, were formed by volcanoes rising from the ocean floor.',
    keyIdeas: [
      { id: 'magma', text: 'Rock melts deep underground into magma', keywords: ['magma', 'melt', 'hot'] },
      { id: 'pressure', text: 'Gas and pressure build up like a shaken soda', main: true, keywords: ['pressure', 'gas', 'soda', 'bubble'] },
      { id: 'erupt', text: 'Too much pressure makes the volcano erupt and magma becomes lava', main: true, keywords: ['erupt', 'lava', 'burst', 'explode'] },
      { id: 'ring', text: 'Many volcanoes are in the Ring of Fire where plates meet', keywords: ['ring of fire', 'plate', 'pacific'] },
      { id: 'land', text: 'Volcanoes can build new land like Hawaii', keywords: ['hawaii', 'new land', 'island', 'build'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What is magma called once it reaches the surface?', accept: ['lava'] },
      { id: 'q2', kind: 'inference', prompt: 'Why does the author compare magma to a shaken bottle of soda?', accept: ['pressure', 'gas', 'bubble', 'burst', 'explode', 'build up', 'pop'] },
    ],
  },
  {
    id: 'katherine-johnson', title: 'Katherine Johnson Counted the Way to the Moon', grade: 5, genre: 'biography',
    text:
      'Katherine Johnson was born in 1918 in White Sulphur Springs, West Virginia, and from the start she loved to count. She counted steps, dishes, and stars. ' +
      'She was so far ahead in school that she started high school at ten and graduated from college at eighteen with degrees in math and French. ' +
      'In 1953 she began working at the agency that would later become NASA, as one of the "human computers," women who did complex calculations by hand. ' +
      'At the time, Black employees were forced to work and eat in separate areas, but Katherine\'s skill and confidence made people notice. She asked to attend important meetings that women usually were not invited to, and eventually she was included. ' +
      'Katherine calculated the paths that spacecraft would follow. In 1962, before astronaut John Glenn orbited Earth, NASA used electronic computers for the math, but Glenn did not fully trust them. He asked for Katherine to check the numbers by hand. "If she says they\'re good," he said, "then I\'m ready to go." ' +
      'Her numbers matched, and the mission succeeded. She later helped plan the Apollo 11 flight to the Moon. ' +
      'In 2015, she received the Presidential Medal of Freedom, one of the highest honors in the United States.',
    keyIdeas: [
      { id: 'math', text: 'Katherine loved numbers and was ahead in school', keywords: ['count', 'math', 'number', 'smart', 'ahead', 'college'] },
      { id: 'nasa', text: 'She worked at NASA as a human computer', main: true, keywords: ['nasa', 'human computer', 'calculat', 'computer'] },
      { id: 'barriers', text: 'She faced segregation but pushed to be included', keywords: ['separate', 'segregat', 'black', 'meeting', 'not invited', 'included'] },
      { id: 'glenn', text: 'John Glenn asked her to check the computer\'s math before his flight', main: true, keywords: ['john glenn', 'glenn', 'check', 'trust', 'orbit'] },
      { id: 'honor', text: 'She helped with Apollo 11 and won the Medal of Freedom', keywords: ['moon', 'apollo', 'medal', 'freedom', 'honor'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What did John Glenn ask Katherine to do before his flight?', accept: ['check', 'numbers', 'math', 'calculat'] },
      { id: 'q2', kind: 'inference', prompt: 'Why do you think John Glenn trusted Katherine more than the electronic computers?', accept: ['smart', 'good at math', 'never wrong', 'right', 'accurate', 'new', 'careful', 'trust', 'skill', 'best'] },
    ],
  },
  {
    id: 'brain-learns', title: 'How Your Brain Learns', grade: 5, genre: 'nonfiction',
    text:
      'Your brain contains about 86 billion nerve cells called neurons. Neurons send tiny electrical and chemical signals to one another, passing messages along connected pathways. ' +
      'Every time you learn something new, such as how to read a hard word or shoot a free throw, your neurons form new connections. ' +
      'The first time you try, the signal travels slowly along a weak path, like walking through tall grass. ' +
      'Each time you practice, the path gets stronger and faster, until it becomes like a smooth sidewalk. That is why practice makes difficult skills feel easier. ' +
      'Mistakes are an important part of this process. When you notice an error and try again, your brain pays extra attention and adjusts the path. ' +
      'Sleep matters too. While you sleep, your brain replays and strengthens what you practiced during the day. ' +
      'Scientists call the brain\'s ability to change and grow neuroplasticity. It means that no one\'s brain is fixed. With effort, good strategies, and rest, everyone can keep getting smarter.',
    keyIdeas: [
      { id: 'neurons', text: 'The brain has billions of neurons that send signals', keywords: ['neuron', 'billion', 'signal', 'nerve'] },
      { id: 'connect', text: 'Learning builds new connections', main: true, keywords: ['connection', 'path', 'new', 'connect'] },
      { id: 'practice', text: 'Practice makes the paths stronger, like grass becoming a sidewalk', main: true, keywords: ['practice', 'stronger', 'sidewalk', 'grass', 'easier', 'faster'] },
      { id: 'mistakes', text: 'Mistakes and sleep help learning', keywords: ['mistake', 'sleep', 'error', 'try again'] },
      { id: 'grow', text: 'Brains can change and grow, so everyone can get smarter', keywords: ['neuroplasticity', 'change', 'grow', 'smarter', 'not fixed'] },
    ],
    questions: [
      { id: 'q1', kind: 'literal', prompt: 'What does your brain do while you sleep?', accept: ['replay', 'strengthen', 'stronger', 'practice', 'remember'] },
      { id: 'q2', kind: 'inference', prompt: 'Why might a mistake actually help you learn?', accept: ['attention', 'try again', 'adjust', 'fix', 'notice', 'learn', 'stronger', 'better'] },
    ],
  },
];
