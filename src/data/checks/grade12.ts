/**
 * Multiple-choice questions and model answers for grades 1 and 2.
 *
 * Format, one block per passage:
 *   # passage-id
 *   = model answer to the first spoken question
 *   = model answer to the second spoken question
 *   KIND | question | right answer | wrong answer | wrong answer
 * KIND is main (big idea), vocab (word meaning), literal (in the text) or
 * inference (read between the lines). Choices are shuffled when shown.
 */
export const CHECKS_12 = `
# fish-tank
= Bubbles lives in a tank by the window.
= Too much food is not good for a small fish.
main | What is this story mostly about? | Feeding the class fish | Buying a new fish | Cleaning a fish tank
literal | What does Bubbles do after he eats? | Swims in and out of his castle | Goes to sleep | Hides by the window

# beach-day
= They found a shell.
= The child loves the beach. The poem says "I love you so."
main | What is this poem mostly about? | A fun day at the beach | A crab that is lost | How to swim in the sea
inference | What happens to the sand castle? | The water washes it away | A crab knocks it down | The kids take it home

# busy-ants
= An ant home is called a colony.
= They follow the smell the first ant left.
main | What is this mostly about? | How ants live and work together | Why ants bite people | How to catch ants
literal | Where are most ant colonies? | Under the ground | Up in trees | In the water

# ducks
= Baby ducks are called ducklings.
= Oil on their feathers keeps the water off.
main | What does this tell you about? | How ducks live and swim | How to feed a duck | Why ducks fly away
literal | What helps a duck swim like a paddle? | Its flat feet | Its long tail | Its bill

# frogs
= The egg hatches into a tadpole.
= The tail helps it swim in the water.
main | What is this mostly about? | How an egg turns into a frog | What fish like to eat | Where bugs live
literal | Which legs does the tadpole grow first? | Back legs | Front legs | All four at once

# red-wagon
= They eat apples.
= The wagon is old, and its wheel squeaks.
main | What is this story mostly about? | A trip to the park with Grandpa | Fixing an old wagon | Losing a ball
inference | How does the child get home? | Riding in the wagon | Riding on a bus | Walking with the ball

# seeds-grow
= A seed needs water, soil, and sun.
= The leaves open to get light from the sun.
main | What is this mostly about? | How a seed turns into a plant | How to cook beans | Why flowers smell good
literal | What comes out of the seed first? | A little root | A green leaf | A flower

# jackie-robinson
= He wore number 42.
= Some fans were mean to him, but he kept playing his best.
main | Why do people remember Jackie Robinson? | He helped open baseball to everyone | He made the first baseball bat | He was the tallest player
literal | What team did Jackie join in 1947? | The Brooklyn Dodgers | The New York Giants | The Boston Red Sox

# jane-goodall
= She named it Jubilee.
= Jane sat still every day, so the chimps got used to her.
main | What is this mostly about? | A woman who learned about chimps | A girl who lost her toy | How to train a chimp
literal | What did the chimps use to get bugs? | Sticks | Rocks | Cups

# my-cat
= The cat's eyes are yellow.
= The child loves the cat and pets her soft, warm fur.
main | What is this poem mostly about? | What a pet cat does all day | A cat that ran away | How to draw a cat
vocab | "She likes to nap upon the mat." What does "nap" mean? | Sleep for a short time | Run very fast | Eat a snack

# pip-pup
= Pip found a red ball.
= Pip did not like the bath. He jumped out.
main | What is this story mostly about? | A pup who gets muddy and needs a bath | A pup who learns to swim | A boy who loses his pup
inference | How did Sam get wet? | Pip shook water on him | He fell in the mud | It started to rain

# rain-roof
= The child saw a rainbow.
= Yes, the child likes rain and jumps in a puddle.
main | What is this poem mostly about? | Having fun on a rainy day | Fixing a wet roof | Losing a pair of boots
literal | What comes up to say hello? | The worms | The birds | The frogs

# snowflakes
= The child catches snowflakes on their tongue.
= It is a cold day. There is snow and the child's cheeks are pink.
main | What is this poem mostly about? | Playing in the snow | Buying new mittens | A trip to the sea
literal | What is true about every snowflake? | No two are the same | They are all gold | They are all round

# ant-grasshopper
= Ant carried food to her home.
= Grasshopper learned to work and save for later.
main | What lesson does this story teach? | Get ready before you need to | Never sing in summer | Ants are mean
inference | Why did Grasshopper have no food in winter? | He played all summer | Ant took his food | The snow hid his food

# big-box
= A new bed came in the box.
= Yes. They played ship, car, and house in it.
main | What is this story mostly about? | Kids using an empty box to play pretend | Moving to a new house | A trip on a real ship
literal | What did they cut in the box to make a house? | A door and a window | A roof | A bed

# boy-wolf
= He watched the sheep.
= He tricked them before, so they did not believe him.
main | What lesson does this story teach? | Always tell the truth | Never watch sheep | Wolves are nice
inference | Why did the boy yell "Wolf!" the first time? | He was bored | He saw a wolf | He lost a sheep

# red-hen
= She made bread.
= She did all the work, and nobody helped her.
main | What lesson does this story teach? | Help with the work if you want to share the prize | Bread is hard to make | Pigs do not like bread
literal | What did the seeds grow into? | Wheat | Corn | Flowers

# lost-mitten
= Kim's mittens were red.
= She thought it was funny that his hand looked cold.
main | What is this story mostly about? | Looking for a lost mitten | Buying new mittens | A snowman that melts
literal | Where did Kim look first? | By the door | In her bed | At school

# the-moon
= The moon is made of rock.
= The sun shines on the moon and makes it glow.
main | What is this mostly about? | Facts about the moon | A trip to the sun | How to stay up late
literal | What did people leave on the moon? | Footprints | A house | A tree

# tortoise-hare
= Tortoise won the race.
= Slow and steady wins. Do not brag or give up.
main | What is this story mostly about? | A slow animal who beats a fast one | A hare who helps a friend | Animals who all take a nap
inference | Why did Hare take a nap? | He was sure he would win | He was sick | He hurt his foot

# wright-brothers
= They fixed bikes.
= Their dad gave them a toy that could fly.
main | Why are the Wright brothers famous? | They made the first plane flight | They made the first bike | They won a big race
literal | How long did the first flight last? | Twelve seconds | Twelve hours | One whole day

# firefighters
= They use ladders to reach high windows.
= The gear keeps them safe from heat and smoke.
main | What is this mostly about? | The many ways firefighters help | How fires start | How to drive a truck
vocab | "They rescue people from floods." What does "rescue" mean? | Save from danger | Teach a lesson | Take a picture

# butterflies
= It is called a chrysalis.
= Its wings are wet and need to dry first.
main | What is this mostly about? | How a caterpillar becomes a butterfly | Why butterflies are orange | How to plant flowers
literal | What does the caterpillar do after it hatches? | Eats a lot of leaves | Flies to a flower | Lays an egg

# rainy-recess
= The child drew a dragon.
= They groaned at first, but in the end they loved it.
main | What is this poem mostly about? | A class that has fun inside on a rainy day | A dragon in the school | A game that nobody won
vocab | "We all forgot the soggy grass." What does "soggy" mean? | Very wet | Very tall | Very green

# library-card
= The child can borrow five books.
= The child loves it and can't wait to go back.
main | What is this story mostly about? | Getting a first library card | Writing a joke book | Losing a library book
vocab | "You can borrow up to five books." What does "borrow" mean? | Take and give back later | Keep forever | Write your name in

# night-sounds
= Crickets chirp in the grass.
= The child feels sleepy and calm.
main | What is this poem mostly about? | Sounds you hear at bedtime | A scary storm | A trip on a train
literal | Who is asleep in the next bed? | The child's sister | A dog | Mom

# penguins
= Penguins eat fish, squid, and krill.
= They huddle to share warmth.
main | What is this mostly about? | How penguins live and stay safe | How penguins learned to fly | Why ice melts
inference | How do a penguin's colors help it? | They make it hard to see | They keep it warm | They help it swim fast

# roberto-clemente
= He played for the Pittsburgh Pirates.
= He helped people and flew to bring food after an earthquake.
main | What is this mostly about? | A great player who helped others | How baseball began | How to hit a home run
literal | What did Roberto use for a ball when he was a boy? | Old socks and string | A round rock | A tennis ball

# ruby-bridges
= Ruby was six years old.
= Angry crowds yelled at her, but she went every day.
main | Why is Ruby Bridges important? | She helped children of all races learn together | She built a new school | She became a judge
inference | Why was Ruby the only student in her class? | Parents took their children out | The school was too small | It was a holiday

# pancakes
= Their dog, Biscuit, ate it.
= Dad laughed and said that one was for Biscuit.
main | What is this story mostly about? | Lily learning to make pancakes | A dog that ran away | Dad burning breakfast
literal | When is it time to flip a pancake? | When the bubbles pop | When it is black | When the dog barks

# stone-soup
= He dropped in a stone.
= Everyone shared a little, and that made the soup good.
main | What lesson does this story teach? | We can do more when we share | Stones taste good | Never open your door
inference | Why did people say they had no food? | They did not want to share it | They had just eaten it all | They did not hear him

# healthy-teeth
= Brush two times a day.
= Soda has sugar, and plaque turns sugar into acid that hurts teeth.
main | What is this mostly about? | How to keep your teeth healthy | Why dentists are busy | How to sing a song
literal | What are holes in your teeth called? | Cavities | Plaque | Floss

# snow-day
= She gave him a cup of hot cocoa.
= Helping Mrs. Brown made him feel good.
main | What is this story mostly about? | A boy who helps a neighbor on a snow day | A boy who gets lost in the snow | A car that won't start
literal | Why was there no school? | It snowed | It was Saturday | Jalen was sick

# garden
= Mr. Lee brought a hose.
= They saw the hard work and wanted to help too.
main | What is this story mostly about? | Turning an empty lot into a garden | Riding the bus to school | Buying tomatoes at a store
vocab | "There was an empty lot at the end of Elm Street." What is a "lot" here? | A piece of land | A lot of people | A big box

# lemonade-stand
= The ball cost ten dollars.
= Leo felt sad. They needed money for the ball.
main | What is this story mostly about? | Kids who earn money for a ball | Kids who lose a ball | A man who sells lemons
inference | Did Rosa and Leo earn enough money? | Yes, with one dollar left | No, they needed more | Yes, but they gave it away

# lion-mouse
= She chewed through the ropes.
= He thought the mouse was too small to help.
main | What lesson does this story teach? | Even small friends can be a big help | Lions should not sleep | Mice are always scared
literal | What was the lion caught in? | A hunter's net | A deep hole | A cage

# new-kid
= She drew a tree with a bird in it.
= Ben remembered feeling alone on his first day.
main | What is this story mostly about? | A boy who helps a new girl make friends | A girl who wins an art show | A class that plays tag
literal | What did Ben ask Amina to do first? | Play tag | Draw with chalk | Read a book

# george-washington-carver
= They called him the plant doctor.
= Cotton made the soil weak, and peanuts made it healthy again.
main | What is this mostly about? | A scientist who used plants to help farmers | A farmer who grew cotton | A doctor who helped sick people
inference | Why did George spend so much time in the woods as a boy? | He was too sick for field work | He was lost | He was hiding from friends

# crow-pitcher
= She dropped in stones.
= Stop, think, and keep trying new ideas.
main | What is this story mostly about? | A bird who solves a problem by thinking | A bird who breaks a pitcher | A bird who hides stones
inference | Why did the stones help the crow? | They made the water rise | They made the water cold | They tipped the pitcher over

# loose-tooth
= Lily found it in the sand by the slide.
= A banana is soft, and the apple hurt his tooth.
main | What is this story mostly about? | A boy who loses a tooth | A boy who falls off a slide | A trip to the dentist
literal | What did Marco find under his pillow in the morning? | A shiny coin | His tooth | A banana

# town-country-mouse
= A huge cat scared them.
= She would rather eat plain food and feel safe.
main | What lesson does this story teach? | A simple, safe life can be better than a fancy one | City food tastes bad | Never visit your family
vocab | "I would rather eat plain food in peace." What does "in peace" mean? | Without being afraid | Without any salt | With a lot of friends

# leaves
= Chlorophyll makes leaves green.
= In winter there is less sun, so trees can't make much food.
main | What is this mostly about? | Why leaves change color in the fall | How to rake leaves | Why trees fall down
vocab | "The green chlorophyll starts to fade." What does "fade" mean? | Slowly go away | Get brighter | Fall on the ground
`;
