/** Grade 1: short, mostly one-syllable words, 55 to 100 words each. */
import { p } from './build';

export const GRADE_1 = [
  p('lost-mitten', 'The Lost Mitten', 1, 'fiction', `
    Kim had two red mittens. One day she went out to play in the snow. She made a big snowman with a hat.
    When she came in, she had just one mitten. "Oh no!" said Kim. She looked by the door. She looked on the steps.
    Then she went back to the snowman. The red mitten was on his hand! Kim laughed. "You can keep it for now," she said.
    "Your hand looks cold."`,
    [['*Kim lost one of her mittens', 'mitten|lost|one'], ['She made a snowman', 'snowman'], ['She looked for it', 'looked'], ['The mitten was on the snowman', 'snowman|hand']],
    [['What color were Kim\'s mittens?', 'red'], ['Why did Kim let the snowman keep the mitten?', 'cold|hand|funny|nice|kind']]),

  p('big-box', 'The Big Box', 1, 'fiction', `
    A big box came to our house. Mom took out a new bed. Then the box was empty. My sister and I got in the box.
    "It is a ship," I said. We sailed on the sea. "It is a car," she said. We drove to the park.
    Then we cut a door and a window. Now it was a house! We put in a pillow and a book. We read in our box house
    until it was time for bed.`,
    [['*Two kids played with a big empty box', 'box|play|empty'], ['It was a ship and a car', 'ship|car'], ['They made it a house', 'house|door|window'], ['They read in it', 'read|book']],
    [['What came in the big box?', 'bed'], ['Did the kids have fun with the box? How do you know?', 'yes|play|ship|car|house|fun']]),

  p('red-wagon', 'Grandpa\'s Red Wagon', 1, 'fiction', `
    Grandpa has an old red wagon. It has a squeaky wheel. On Sunday, we fill it up. We put in apples, a ball, and a blanket.
    Then we pull it to the park. Squeak, squeak, squeak goes the wheel. At the park, we sit on the blanket and eat the apples.
    We play catch with the ball. When we go home, I ride in the wagon. Grandpa pulls me. Squeak, squeak, squeak.`,
    [['*Grandpa and the child take the wagon to the park', 'wagon|park|grandpa'], ['The wheel squeaks', 'squeak|wheel'], ['They eat apples and play catch', 'apple|catch|ball'], ['The child rides home', 'ride|home']],
    [['What do they eat at the park?', 'apple'], ['Why does the wagon go squeak?', 'old|wheel']]),

  p('fish-tank', 'A Fish Named Bubbles', 1, 'fiction', `
    Our class has a fish. His name is Bubbles. He is orange and white. He lives in a tank by the window.
    Each day, one kid feeds him. Today it is my turn! I take a pinch of food. Not too much! I drop it in the tank.
    Bubbles swims up fast. Gulp, gulp. He eats it all. Then he swims in and out of his little castle.
    I think he says thank you.`,
    [['*The class has a fish named Bubbles', 'fish|bubbles|class'], ['Today it is my turn to feed him', 'turn|feed|food'], ['He eats fast', 'eat|gulp|swim'], ['He swims in his castle', 'castle']],
    [['Where does Bubbles live?', 'tank|window|class'], ['Why does the child use just a pinch of food?', 'too much|sick|small|little|not too']]),

  p('ducks', 'Ducks', 1, 'nonfiction', `
    Ducks are birds that like the water. They have flat feet. Their feet help them swim like paddles.
    Ducks have a bill, not a beak with a point. They use the bill to find bugs and plants to eat.
    A duck has oil on its feathers. The oil keeps the duck dry, even in the rain. Mother ducks lay eggs in a nest.
    Baby ducks are called ducklings. They can swim when they are one day old!`,
    [['*Ducks are birds made for the water', 'duck|water|bird'], ['Flat feet help them swim', 'feet|swim|paddle'], ['Oil keeps them dry', 'oil|dry'], ['Babies are ducklings', 'duckling|baby|egg']],
    [['What are baby ducks called?', 'duckling'], ['Why don\'t ducks get wet and cold in the rain?', 'oil|feather|dry']]),

  p('seeds-grow', 'How a Seed Grows', 1, 'nonfiction', `
    A seed is small, but a plant is inside it. To grow, a seed needs water, soil, and sun.
    First, the seed gets wet in the soil. Then a little root comes out. The root goes down to drink water.
    Next, a stem pokes up out of the dirt. Green leaves open up to get the sun. Day by day, the plant gets bigger.
    Some plants grow flowers. Some grow food, like beans and corn!`,
    [['*A seed grows into a plant', 'seed|plant|grow'], ['It needs water, soil, and sun', 'water|soil|sun'], ['A root goes down and a stem comes up', 'root|stem'], ['Some grow flowers or food', 'flower|food|bean|corn']],
    [['What three things does a seed need?', 'water|soil|sun'], ['Why do the leaves open up?', 'sun|light']]),

  p('the-moon', 'The Moon', 1, 'nonfiction', `
    At night, look up. You may see the moon! The moon is a big ball of rock. It goes around the Earth.
    The moon does not make its own light. The sun shines on it, and that is why it glows.
    Some nights the moon looks round. Some nights it looks like a thin smile. Some nights you can not see it at all.
    People have walked on the moon. They left their footprints there!`,
    [['*The moon is a ball of rock that goes around the Earth', 'moon|rock|earth|around'], ['The sun makes it glow', 'sun|light|glow|shine'], ['Its shape looks different', 'round|thin|smile|shape|look'], ['People walked on it', 'walk|footprint|people']],
    [['What is the moon made of?', 'rock'], ['Why can we see the moon at night if it has no light?', 'sun|shine']]),

  p('busy-ants', 'Busy Ants', 1, 'nonfiction', `
    Ants are small, but they are strong. An ant can lift things much bigger than it is.
    Ants live together in a home called a colony. Most colonies are under the ground. They have many rooms and tunnels.
    Each ant has a job. Some ants dig. Some ants find food. Some ants take care of the eggs.
    When an ant finds food, it leaves a smell on the ground. The other ants follow the smell to the food.`,
    [['*Ants live and work together', 'ant|together|colony|work'], ['They are strong', 'strong|lift'], ['Each ant has a job', 'job|dig|food|egg'], ['They follow a smell to food', 'smell|follow']],
    [['What is an ant home called?', 'colony'], ['How do other ants find the food?', 'smell|follow']]),

  p('wright-brothers', 'The Wright Brothers', 1, 'biography', `
    Orville and Wilbur Wright were brothers. When they were boys, their dad gave them a toy that could fly.
    They played with it until it broke. Then they made their own! When they grew up, they fixed bikes in a shop.
    But they still dreamed of flying. They made a plane with wings and a motor. In 1903, Orville flew the plane.
    It stayed up for just twelve seconds. It was the first plane flight!`,
    [['*The Wright brothers made the first airplane that flew', 'plane|first|flight|fly'], ['They loved a flying toy as boys', 'toy'], ['They fixed bikes', 'bike|shop'], ['The flight was twelve seconds', 'twelve|seconds|1903']],
    [['What did the brothers fix in their shop?', 'bike'], ['What helped the brothers start dreaming about flying?', 'toy|dad']]),

  p('jackie-robinson', 'Jackie Robinson', 1, 'biography', `
    Jackie Robinson loved sports. He was fast and strong. He played baseball, football, and more.
    Long ago, Black players could not play on the top baseball teams. In 1947, Jackie Robinson joined the Brooklyn Dodgers.
    Some fans were mean to him. But he kept playing his best. He was a great hitter and a fast runner.
    He showed that the teams should be for everyone. Today, every player wears his number, 42, on one special day each year.`,
    [['*Jackie Robinson was the first Black player on a top baseball team', 'baseball|team|black|first|joined'], ['Some fans were mean', 'mean|fan'], ['He kept playing his best', 'best|hitter|runner'], ['Players wear 42 to remember him', '42|number']],
    [['What number did Jackie Robinson wear?', '42'], ['Why was it brave of Jackie to keep playing?', 'mean|fan|hard']]),

  p('jane-goodall', 'Jane and the Chimps', 1, 'biography', `
    When Jane Goodall was a little girl, she got a toy chimp. She named it Jubilee. Jane loved animals.
    She wanted to go to Africa to see them. When she grew up, she did! Jane went to a forest to watch chimps.
    At first, the chimps ran away. Jane sat still each day. Then the chimps let her watch them. She saw them use sticks to get bugs to eat.
    Jane taught the world about chimps.`,
    [['*Jane Goodall studied chimps in Africa', 'chimp|africa|jane'], ['She loved animals as a girl', 'toy|jubilee|animal'], ['She was patient until they let her watch', 'still|watch|ran away'], ['Chimps use sticks', 'stick|bug']],
    [['What did Jane name her toy chimp?', 'jubilee'], ['Why did the chimps let Jane watch them in the end?', 'still|every day|each day|patient|quiet']]),

  p('tortoise-hare', 'The Tortoise and the Hare', 1, 'folktale', `
    Hare was very fast. "No one can beat me," he said. Tortoise was slow. "I will race you," said Tortoise.
    All the animals came to watch. Hare ran far ahead. "Tortoise is so slow. I can take a nap," said Hare.
    He went to sleep under a tree. Tortoise did not stop. Step, step, step. When Hare woke up, he ran fast.
    But it was too late! Tortoise had won the race.`,
    [['*Tortoise and Hare had a race', 'race|tortoise|hare'], ['Hare took a nap', 'nap|sleep'], ['Tortoise did not stop', 'stop|slow|step'], ['Tortoise won', 'won|win']],
    [['Who won the race?', 'tortoise'], ['What lesson does this story teach?', 'slow|steady|stop|give up|brag|nap|keep going']]),

  p('ant-grasshopper', 'The Ant and the Grasshopper', 1, 'folktale', `
    It was summer. Grasshopper sang and played all day. Ant was busy. She carried food to her home, one bit at a time.
    "Come and play!" said Grasshopper. "I can not," said Ant. "I am saving food for winter." Grasshopper just laughed.
    Then winter came. It was cold, and the snow was deep. Grasshopper had no food. Ant had lots.
    Grasshopper said, "Next summer, I will work and save, too."`,
    [['*Ant saved food but Grasshopper played', 'ant|grasshopper|food|play|save'], ['Ant worked all summer', 'summer|busy|carried'], ['Winter came and Grasshopper had no food', 'winter|no food|cold'], ['Grasshopper will save next time', 'next|save|work']],
    [['What did Ant carry to her home?', 'food'], ['What did Grasshopper learn?', 'work|save|plan|food|winter']]),

  p('boy-wolf', 'The Boy Who Cried Wolf', 1, 'folktale', `
    A boy had a job. He watched the sheep on the hill. He was bored. So he yelled, "Wolf! Wolf!"
    The people in town ran up the hill to help. But there was no wolf. The boy laughed. The next day, he did it again.
    Then one day, a real wolf came! "Wolf! Wolf!" he yelled. But no one came. They did not believe him this time.
    The boy learned to always tell the truth.`,
    [['*The boy lied about a wolf', 'wolf|boy|yell'], ['People ran to help but there was no wolf', 'ran|help|no wolf'], ['A real wolf came and no one came', 'real|no one'], ['He learned to tell the truth', 'truth']],
    [['What was the boy\'s job?', 'sheep|watch'], ['Why didn\'t the people come the last time?', 'believe|lie|trick|truth']]),

  p('my-cat', 'My Cat', 1, 'poetry', `
    My cat is gray, my cat is fat. She likes to nap upon the mat.
    She chases string, she chases flies. She has two big and yellow eyes.
    She sits up high to watch the street. She licks her paws and licks her feet.
    And when the night is dark and deep, she curls up on my bed to sleep.
    I pet her fur, so soft and warm. She purrs and purrs, a happy storm.`,
    [['*The poem is about a pet cat', 'cat'], ['She naps and chases things', 'nap|chase|string|flies'], ['She has yellow eyes', 'eye|yellow|gray'], ['She sleeps on the bed and purrs', 'sleep|bed|purr']],
    [['What color are the cat\'s eyes?', 'yellow'], ['How does the child feel about the cat?', 'love|like|happy|soft|warm|pet']]),

  p('snowflakes', 'Snowflakes', 1, 'poetry', `
    Snowflakes fall without a sound, soft and white upon the ground.
    One lands on my nose, so cold. One lands on my mitten, gold.
    No two flakes are just the same. Each one has a shape, not a name.
    I catch some on my tongue to eat. Then I stomp my snowy feet.
    We build a fort, we slide downhill, until our cheeks are pink and chill.`,
    [['*Snow is falling and the child plays in it', 'snow|flake|fall'], ['No two flakes are the same', 'same|shape'], ['The child catches them on their tongue', 'tongue|catch'], ['They build a fort and slide', 'fort|slide']],
    [['Where does the child catch snowflakes to eat?', 'tongue'], ['Is it a warm day or a cold day? How do you know?', 'cold|snow|chill|pink']]),

  p('beach-day', 'At the Beach', 1, 'poetry', `
    The sand is hot, the sea is blue. I dig a hole, and you dig too.
    The waves come in, the waves go out. A crab runs by, and we both shout!
    We build a castle, tall and wide, until it melts in the high tide.
    We find a shell, all pink and white. I hold it close and hold it tight.
    The sun goes down, it is time to go. Bye, beach! I love you so.`,
    [['*Two kids have a day at the beach', 'beach|sand|sea'], ['They dig and see a crab', 'dig|crab'], ['The tide melts their castle', 'castle|tide|melt'], ['They find a shell', 'shell']],
    [['What did the kids find that was pink and white?', 'shell'], ['How does the child feel about the beach?', 'love|happy|fun|like']]),
];
