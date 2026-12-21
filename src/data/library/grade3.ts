/** Grade 3: 115 to 180 words each. */
import { p } from './build';

export const GRADE_3 = [
  p('spelling-bee', 'The Spelling Bee', 3, 'fiction', `
    Keisha had practiced for weeks. Every night after dinner, her mom read words from a long list, and Keisha spelled them out loud.
    On the day of the spelling bee, the gym was packed. Keisha's hands were shaking. One by one, students stepped up to the microphone.
    Some spelled their words perfectly. Others heard the bell and sat down. Soon only Keisha and a boy named Tomas were left.
    "Neighbor," said the judge. Tomas paused. "N-E-I-B-O-R," he said. Ding! The bell rang.
    Now it was Keisha's turn. If she got her word right, she would win. "Island," said the judge. Keisha took a deep breath. She remembered the silent letter.
    "I-S-L-A-N-D." The crowd cheered! Keisha had won. Tomas walked over and shook her hand. "Good job," he said. "Next year, I'm studying silent letters, too."`,
    [['*Keisha won the spelling bee', 'keisha|won|win|spelling bee'], ['She practiced for weeks with her mom', 'practice|mom|list'], ['She was nervous', 'shaking|nervous'], ['Tomas missed neighbor', 'tomas|neighbor'], ['She spelled island with the silent letter', 'island|silent']],
    [['What word did Keisha spell to win?', 'island'], ['How did Keisha\'s practice help her win?', 'silent|letter|remember|practice|studied|ready']]),

  p('grandmas-quilt', 'Grandma\'s Quilt', 3, 'fiction', `
    On rainy afternoons, Grandma Lu pulled out her quilt. It was made of many colorful squares, all stitched together by hand.
    "Every square tells a story," she said. Mei pointed to a yellow square with tiny flowers. "That was from the dress I wore on my first day in this country," said Grandma.
    Mei pointed to a blue square. "That was your grandpa's favorite shirt. He wore it every Sunday."
    A red square was soft and fuzzy. "That came from your baby blanket," Grandma said with a smile. Mei could hardly believe she had once been small enough to wrap in it.
    That night, Mei had an idea. She asked Grandma to teach her to sew. Together, they started a new quilt. Mei chose the first square herself: a piece of her old soccer jersey.`,
    [['*Grandma\'s quilt squares each tell a family story', 'quilt|square|story'], ['A yellow square from her first day in the country', 'yellow|dress|first day'], ['A blue square from grandpa\'s shirt', 'blue|grandpa|shirt'], ['A red square from Mei\'s baby blanket', 'red|baby|blanket'], ['Mei and Grandma start a new quilt', 'new quilt|sew|jersey']],
    [['What was the red square from?', 'baby blanket|blanket'], ['Why did Mei choose her soccer jersey for the new quilt?', 'story|memory|remember|her own|special|important']]),

  p('camping-storm', 'Storm at Camp', 3, 'fiction', `
    The first night of the camping trip was perfect. We roasted marshmallows and counted stars. Then, on the second night, the wind started to howl.
    Thunder boomed so loudly that the ground seemed to shake. Rain hammered on the tent. My little brother Andre grabbed my arm. "What if the tent blows away?" he whispered.
    I was scared too, but I did not say so. Instead, I turned on my flashlight. "Let's count," I said. "When you see lightning, count until the thunder comes. If the number gets bigger, the storm is moving away."
    Flash! We counted. "One, two, three." Boom! The next time, we got to five. Then eight. Then twelve.
    By the time we reached twenty, Andre was asleep. In the morning, the sky was clear, and everything smelled fresh.`,
    [['*A storm hit during a camping trip and the narrator calmed their brother', 'storm|camp|brother|andre'], ['Thunder and rain were loud', 'thunder|rain'], ['Andre was scared', 'scared|whisper|grab'], ['They counted between lightning and thunder', 'count|lightning'], ['The storm moved away and Andre slept', 'away|asleep|clear']],
    [['What did they count between?', 'lightning|thunder'], ['Why didn\'t the narrator say they were scared too?', 'brother|andre|calm|help|brave|worse']]),

  p('missing-hamster', 'Where Is Peanut?', 3, 'fiction', `
    On Saturday morning, Jordan ran to feed his hamster, Peanut. The cage door was open, and the cage was empty!
    Jordan searched under his bed, behind the dresser, and inside every shoe. No Peanut. His sister Nia had an idea. "Hamsters love seeds," she said. "Let's set a trap that won't hurt him."
    They put a few sunflower seeds in the middle of the hallway. Then they sprinkled a thin line of flour around them. "If Peanut walks through the flour, we will see his footprints," said Nia.
    The next morning, the seeds were gone. Tiny white footprints led down the hall, past the bathroom, and into the kitchen. They stopped at a bag of oats in the bottom cupboard.
    Jordan opened the bag slowly. There was Peanut, fat and happy, sleeping on a pile of oats.`,
    [['*Jordan\'s hamster escaped and they found him', 'hamster|peanut|found|escape|empty'], ['Jordan searched everywhere', 'search|bed|shoe'], ['Nia set a trap with seeds and flour', 'seed|flour|trap|nia'], ['Footprints led to the kitchen', 'footprint|kitchen'], ['Peanut was sleeping in the oats', 'oat|sleep']],
    [['What did Nia sprinkle around the seeds?', 'flour'], ['Why did Nia use flour?', 'footprint|track|see|where|follow']]),

  p('octopus', 'The Clever Octopus', 3, 'nonfiction', `
    An octopus is one of the smartest animals in the sea. It has eight arms, three hearts, and blue blood!
    Each arm is covered with suckers. The suckers can grab, taste, and feel things. An octopus can use its arms to open shells, or even unscrew the lid of a jar.
    Octopuses are masters of hiding. Special cells in their skin let them change color in less than a second. They can look like rocks, sand, or seaweed. Some can even change the bumps on their skin to match the things around them.
    If a predator gets too close, an octopus can squirt a cloud of dark ink and swim away fast. Because its body has no bones, an octopus can squeeze through a hole the size of a coin.`,
    [['*The octopus is a smart sea animal', 'octopus|smart|sea'], ['It has eight arms and three hearts', 'eight|arm|heart'], ['Suckers grab and taste', 'sucker|grab|taste'], ['It changes color to hide', 'color|hide|change'], ['It squirts ink and squeezes through holes', 'ink|squeeze|bones']],
    [['How many hearts does an octopus have?', 'three|3'], ['How does having no bones help an octopus?', 'squeeze|hole|small|escape|hide']]),

  p('recycling', 'Where Does Recycling Go?', 3, 'nonfiction', `
    When you toss a can into the recycling bin, where does it go? First, a truck picks up the bin and takes everything to a recycling center.
    At the center, machines and workers sort the items. Magnets pull out steel cans. Fans blow light paper away from heavier things. Workers pick out trash that does not belong.
    Next, each material is cleaned and broken down. Plastic bottles are chopped into tiny flakes. Paper is mixed with water to make a mushy pulp. Glass is crushed and melted.
    Then factories use these materials to make new things. Old plastic bottles can become fleece jackets or playground slides. Old paper becomes new boxes.
    Recycling saves energy and keeps garbage out of landfills. But the best plan is to use less in the first place.`,
    [['*Recycled things are sorted, cleaned and made into new things', 'recycling|sort|new'], ['A truck takes it to a center', 'truck|center'], ['Magnets and fans sort it', 'magnet|fan|sort'], ['Plastic, paper and glass are broken down', 'plastic|paper|glass|flake|pulp|melt'], ['Recycling saves energy but using less is best', 'energy|landfill|less']],
    [['What pulls the steel cans out?', 'magnet'], ['Why is using less even better than recycling?', 'energy|garbage|landfill|waste|less|save']]),

  p('plants-make-food', 'How Plants Make Food', 3, 'nonfiction', `
    You get food by eating, but plants make their own food. This process is called photosynthesis.
    A plant needs three things to make food: sunlight, water, and a gas called carbon dioxide. Roots soak up water from the soil. Tiny holes in the leaves take in carbon dioxide from the air.
    Leaves are green because they are full of something called chlorophyll. Chlorophyll catches energy from sunlight. The plant uses that energy to turn water and carbon dioxide into sugar. The sugar is the plant's food. It helps the plant grow roots, stems, leaves, and fruit.
    While making food, plants also give off oxygen. That is the gas people and animals need to breathe. So every time you take a breath, you can thank a plant!`,
    [['*Plants make their own food through photosynthesis', 'photosynthesis|own food|make'], ['They need sunlight, water and carbon dioxide', 'sunlight|water|carbon dioxide'], ['Chlorophyll catches sunlight and makes leaves green', 'chlorophyll|green'], ['They make sugar to grow', 'sugar|grow'], ['They give off oxygen we breathe', 'oxygen|breathe']],
    [['What makes leaves green?', 'chlorophyll'], ['Why should we thank plants when we breathe?', 'oxygen']]),

  p('why-sleep', 'Why Do We Sleep?', 3, 'nonfiction', `
    You spend about one third of your life asleep. That might sound like a waste of time, but sleep is one of the most important things your body does.
    While you sleep, your brain is busy. It sorts through everything you learned during the day and stores the important parts. That is why a good night's sleep helps you remember your spelling words or math facts.
    Your body also repairs itself during sleep. Muscles grow, cuts heal, and your body makes chemicals that help you fight germs.
    Kids your age need nine to twelve hours of sleep each night. Without enough, it is harder to pay attention, and you may feel grumpy.
    To sleep well, go to bed at the same time each night, and turn off screens an hour before bed.`,
    [['*Sleep is important for your brain and body', 'sleep|important|brain|body'], ['The brain stores what you learned', 'learn|remember|store'], ['The body repairs and grows', 'repair|muscle|heal|germ'], ['Kids need nine to twelve hours', 'nine|twelve|hours'], ['Tips: same bedtime and no screens', 'same time|screen']],
    [['How many hours of sleep do kids need?', 'nine|twelve|9|12'], ['Why might a student do better on a test after a good night\'s sleep?', 'remember|brain|learn|store|attention']]),

  p('harriet-tubman', 'Harriet Tubman', 3, 'biography', `
    Harriet Tubman was born into slavery in Maryland around 1822. As a young woman, she decided she would be free. In 1849, she escaped, walking at night and following the North Star all the way to Pennsylvania.
    But Harriet was not happy being free alone. Her family and friends were still enslaved. So she went back.
    Harriet became a conductor on the Underground Railroad. It was not a real railroad. It was a secret network of people and safe houses that helped enslaved people escape to freedom.
    Over about ten years, she made around thirteen trips and led about seventy people to freedom. She later said she never lost a single passenger.
    During the Civil War, she worked as a nurse, a scout, and even a spy. Harriet Tubman is remembered as one of the bravest people in American history.`,
    [['*Harriet Tubman escaped slavery and led others to freedom', 'harriet|freedom|free|escape'], ['She followed the North Star', 'north star'], ['She went back for her family', 'back|family'], ['She was a conductor on the Underground Railroad', 'underground railroad|conductor|secret'], ['She was a nurse, scout and spy in the Civil War', 'nurse|scout|spy|civil war']],
    [['What did Harriet follow when she escaped at night?', 'north star|star'], ['Why did Harriet go back after she was free?', 'family|friend|help|others']]),

  p('cesar-chavez', 'Cesar Chavez', 3, 'biography', `
    Cesar Chavez was born in Arizona in 1927. When he was a boy, his family lost their farm. They moved to California and became migrant farm workers, traveling from farm to farm to pick crops.
    The work was very hard. Workers bent over in the hot sun all day for very little money. Many did not have clean water or a place to rest. Cesar went to more than thirty schools because his family moved so often.
    As an adult, Cesar decided to help farm workers. With Dolores Huerta, he started a group that later became the United Farm Workers.
    Cesar believed in peaceful protest. He led marches and asked people across the country not to buy grapes until workers were treated fairly. Millions of people listened. Over time, farm workers won better pay and safer conditions.`,
    [['*Cesar Chavez worked peacefully to help farm workers', 'cesar|chavez|farm worker|help'], ['His family became migrant workers', 'migrant|lost|farm'], ['The work was hard and paid little', 'hard|hot|money|little'], ['He started a group with Dolores Huerta', 'dolores|huerta|united farm workers'], ['People stopped buying grapes', 'grape|peaceful|march']],
    [['What fruit did Cesar ask people not to buy?', 'grape'], ['Why did Cesar go to more than thirty schools?', 'moved|migrant|travel|farm']]),

  p('ellen-ochoa', 'Ellen Ochoa', 3, 'biography', `
    Ellen Ochoa grew up in California. Her mother loved learning and took college classes for many years. Ellen learned from her that school was worth working hard for.
    Ellen loved math, science, and music. She played the flute and was very good at it. In college, she studied physics, and then she became an engineer.
    Ellen invented ways for computers to use light to study pictures. Then she set an even bigger goal: she wanted to be an astronaut.
    In 1993, she flew on the space shuttle Discovery. She became the first Hispanic woman to go to space. She even brought her flute and played it while floating in orbit!
    Ellen went to space four times. Later, she became the director of the Johnson Space Center, which trains astronauts and helps run space missions.`,
    [['*Ellen Ochoa became the first Hispanic woman in space', 'ellen|ochoa|space|first|astronaut'], ['Her mother loved learning', 'mother|learning'], ['She played the flute', 'flute'], ['She was an engineer and inventor', 'engineer|invent|computer'], ['She led the Johnson Space Center', 'director|johnson|center']],
    [['What instrument did Ellen play in space?', 'flute'], ['How did Ellen\'s mother help her reach her goals?', 'learning|school|hard|college|example']]),

  p('wind-and-sun', 'The Wind and the Sun', 3, 'folktale', `
    One day, the Wind and the Sun argued about who was stronger. "I can knock down trees," boasted the Wind. "Nothing is stronger than me."
    Just then, they saw a traveler walking down the road in a long coat. "Let's have a contest," said the Sun. "Whoever can make that man take off his coat is the strongest."
    The Wind went first. He blew and blew. Leaves flew, and branches bent. But the harder the Wind blew, the tighter the man held his coat around him.
    At last, the Wind gave up. Then it was the Sun's turn. The Sun came out from behind a cloud and shined gently and warmly. Soon the man began to sweat. He unbuttoned his coat, then took it off and sat in the shade.
    Kindness can do what force cannot.`,
    [['*The Wind and Sun had a contest to see who was stronger', 'wind|sun|contest|stronger'], ['They tried to make a man take off his coat', 'coat|man|traveler'], ['The Wind blew hard but the man held on', 'blew|tighter|held'], ['The Sun shined warmly and the man took off his coat', 'warm|shined|took it off|sweat'], ['Kindness beats force', 'kindness|force']],
    [['What did the man take off?', 'coat'], ['What lesson does this story teach?', 'kind|gentle|force|nice|warm']]),

  p('elves-shoemaker', 'The Elves and the Shoemaker', 3, 'folktale', `
    Once there was a poor shoemaker. He had only enough leather to make one last pair of shoes. He cut the leather and left it on his table, planning to sew it in the morning.
    When he woke up, he was amazed. On the table sat a finished pair of shoes, with perfect tiny stitches. A woman bought them for a high price, and the shoemaker bought leather for two more pairs.
    Again, he left the leather out, and again, the shoes were finished by morning. This went on for weeks, and soon the shoemaker was no longer poor.
    One night, he and his wife hid and watched. At midnight, two tiny elves in ragged clothes climbed onto the table and sewed quickly. The shoemaker's wife said, "They have helped us so much. Let's help them."
    She sewed them little shirts and coats. The elves put them on, danced with joy, and were never seen again.`,
    [['*Elves secretly helped a poor shoemaker', 'elves|elf|shoemaker|help'], ['He had leather for one last pair', 'leather|last pair'], ['Shoes were finished each morning', 'finished|morning'], ['He became rich', 'no longer poor|sold|price'], ['His wife made clothes to thank the elves', 'wife|clothes|shirt|coat|thank']],
    [['What did the shoemaker leave on the table each night?', 'leather'], ['Why did the wife make clothes for the elves?', 'thank|help|ragged|kind|back']]),

  p('monkey-crocodile', 'The Monkey and the Crocodile', 3, 'folktale', `
    A monkey lived in a tree by a wide river. The tree was full of sweet fruit. Each day, a crocodile swam by, and the monkey tossed him some fruit. They became friends.
    But the crocodile's wife was greedy. "If the fruit is so sweet, the monkey's heart must be even sweeter," she said. "Bring it to me!"
    The next day, the crocodile said, "Friend, come to my home for dinner. Climb on my back, and I'll carry you across." Halfway across the river, the crocodile laughed. "My wife wants to eat your heart!"
    The monkey thought fast. "Oh no! I left my heart back in my tree. Take me back, and I will get it."
    The silly crocodile swam back. The monkey leaped into the tree, safe. "A heart can't be left in a tree," he called down. "And a true friend would never trick me."`,
    [['*A clever monkey escaped a crocodile\'s trick', 'monkey|crocodile|trick|clever|escape'], ['They were friends and the monkey shared fruit', 'friend|fruit'], ['The wife wanted the monkey\'s heart', 'wife|heart'], ['The monkey said his heart was in the tree', 'left my heart|tree'], ['The monkey got back to safety', 'safe|leaped|back']],
    [['Where did the monkey say he left his heart?', 'tree'], ['Why did the monkey\'s trick work?', 'silly|believed|fooled|crocodile|think fast|clever']]),

  p('my-block', 'My Block', 3, 'poetry', `
    On my block, the morning starts with Mr. Jones and his flower carts. Red geraniums, yellow mums, he whistles while the bus stop hums.
    Mrs. Diaz sweeps her stoop and waves to the kids in a jump-rope group. Double dutch, the ropes go slap. The little ones sing and clap, clap, clap.
    The bakery smells of bread so sweet, it floats like music down the street. The corner store has sour candy, and Mr. Kim says, "Hey there, Andy!"
    At night the streetlights glow like stars. We sit on steps and count the cars. Some people think my block is small and plain, but it is the biggest world of all.`,
    [['*The poem shows a busy, friendly city block', 'block|street'], ['Mr. Jones sells flowers', 'flower|jones'], ['Kids jump rope', 'jump-rope|double dutch|rope'], ['The bakery and corner store', 'bakery|bread|store|candy'], ['At night they sit on the steps', 'night|steps|streetlights']],
    [['What does Mr. Jones sell?', 'flower'], ['What does the poet mean by "the biggest world of all"?', 'love|important|everything|home|people|special']]),

  p('four-seasons', 'Four Seasons', 3, 'poetry', `
    In spring, the world wakes up from sleep. The robins sing, the puddles deep. Small green buds pop out on trees, and flowers wave to every breeze.
    In summer, days are long and hot. We swim and splash and play a lot. Fireflies blink in evening light, and ice cream melts with every bite.
    In fall, the leaves turn red and brown. They twirl and spin and tumble down. We rake them up in piles so high, then jump right in and touch the sky.
    In winter, snow is soft and white. The cold wind bites, the stars are bright. We sip hot cocoa, warm and sweet, and dream of spring with sleepy feet.`,
    [['*The poem describes all four seasons', 'season|spring|summer|fall|winter'], ['Spring has robins and buds', 'robin|bud'], ['Summer is hot with swimming and fireflies', 'hot|swim|fireflies'], ['Fall leaves fall into piles', 'leaves|rake|pile'], ['Winter has snow and cocoa', 'snow|cocoa']],
    [['What do they jump into in the fall?', 'leaves|pile'], ['Why does the poet "dream of spring" in winter?', 'cold|warm|miss|wait|next|again']]),
];
