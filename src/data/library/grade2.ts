/** Grade 2: 105 to 160 words each. */
import { p } from './build';

export const GRADE_2 = [
  p('loose-tooth', 'The Wiggly Tooth', 2, 'fiction', `
    Marco had a loose tooth. It was in the front, and it wiggled when he talked. He wiggled it with his tongue all through math.
    At lunch, he tried to eat an apple, but it hurt too much. "Try a banana," said his friend Lily.
    After lunch, the class went outside for recess. Marco ran to the slide. He climbed up the ladder, sat down, and zoomed to the bottom.
    When he stood up, something felt different. He put his finger in his mouth. There was a big gap! "My tooth!" he shouted.
    Everyone helped him look. Lily found it in the sand by the slide. Marco wrapped the tiny tooth in a napkin and put it in his pocket.
    That night, he put it under his pillow. In the morning, there was a shiny coin.`,
    [['*Marco lost his loose tooth', 'tooth|loose|lost'], ['Eating an apple hurt', 'apple|hurt'], ['It came out on the slide', 'slide|recess'], ['Lily found it in the sand', 'lily|found|sand'], ['He got a coin under his pillow', 'coin|pillow']],
    [['Where did Lily find the tooth?', 'sand|slide'], ['Why did Lily tell Marco to try a banana?', 'soft|hurt|apple|tooth']]),

  p('new-kid', 'The New Kid', 2, 'fiction', `
    On Monday, a new girl came to Room 12. Her name was Amina, and she had just moved from far away.
    She sat at the desk next to Ben. She did not say a word all morning. At recess, she stood by the wall and watched the other kids play.
    Ben remembered his first day at a new school. He had felt alone, too. So he walked over to Amina. "Do you want to play tag?" he asked.
    Amina shook her head. Ben did not give up. "How about drawing?" he said. He took out some chalk. Amina smiled a little. She drew a tall tree with a bird in it.
    "That is so good!" said Ben. Soon three more kids came to draw. By the end of the week, Amina was laughing with everyone.`,
    [['*Ben helped a new girl make friends', 'ben|amina|new|friend'], ['Amina was quiet and alone at first', 'quiet|alone|did not say|wall'], ['Ben remembered feeling alone', 'remember|first day'], ['They drew with chalk', 'chalk|draw|drew'], ['Soon she was laughing with everyone', 'laugh|everyone']],
    [['What did Amina draw?', 'tree|bird'], ['Why did Ben want to help Amina?', 'alone|remember|new|first day|felt']]),

  p('library-card', 'My First Library Card', 2, 'fiction', `
    Today was a big day. Dad took me to the public library to get my very own library card.
    The librarian, Ms. Ortiz, had glasses on a chain. She asked me to write my name on a form. I wrote it slowly and carefully.
    Then she handed me a blue card with my name on it. "Now you can borrow up to five books at a time," she said.
    Five books! I walked up and down the rows. I picked a book about sharks, a book of jokes, and a mystery about a lost dog.
    Ms. Ortiz scanned each one. "Bring them back in three weeks," she said.
    That night, I read the joke book to Dad. He laughed so hard that he snorted. I can not wait to go back for more.`,
    [['*The child got a library card and borrowed books', 'library|card|borrow|book'], ['Ms. Ortiz helped', 'ortiz|librarian'], ['They can take five books', 'five'], ['They picked sharks, jokes and a mystery', 'shark|joke|mystery'], ['Dad laughed at the jokes', 'dad|laugh']],
    [['How many books can the child borrow at a time?', 'five|5'], ['How does the child feel about the library? How do you know?', 'happy|excited|love|can not wait|back|more']]),

  p('lemonade-stand', 'The Lemonade Stand', 2, 'fiction', `
    Rosa and her brother Leo wanted to buy a new soccer ball. It cost ten dollars. "Let's make a lemonade stand!" said Rosa.
    They squeezed lemons, stirred in sugar, and added lots of ice. Leo made a sign that said "Lemonade 50 cents."
    They set up a table on the corner. For a long time, nobody came. Leo was sad. Then a man walking his dog stopped. "One cup, please," he said.
    After that, more people came. A mail carrier bought two cups. Some kids from down the street bought four.
    By the end of the day, the pitcher was empty. They counted their money. They had eleven dollars! The next morning, they bought the ball and still had one dollar left.`,
    [['*Rosa and Leo sold lemonade to buy a soccer ball', 'lemonade|ball|soccer'], ['They made lemonade and a sign', 'lemon|sugar|sign'], ['Nobody came at first', 'nobody|sad'], ['Then many people bought cups', 'cup|bought|people'], ['They made eleven dollars', 'eleven|dollar|money']],
    [['How much did the soccer ball cost?', 'ten|10'], ['How did Leo feel when nobody came? Why?', 'sad|worried|money|ball']]),

  p('butterflies', 'From Egg to Butterfly', 2, 'nonfiction', `
    A butterfly goes through four stages in its life. This big change is called metamorphosis.
    First, a butterfly lays a tiny egg on a leaf. Next, a caterpillar hatches out of the egg. The caterpillar is very hungry. It eats and eats leaves and grows bigger and bigger.
    Then the caterpillar makes a hard case around itself. This is called a chrysalis. Inside, the caterpillar's body changes in amazing ways.
    At last, the chrysalis opens. Out comes a butterfly with wet, crumpled wings! It waits for its wings to dry. Then it flies away to find flowers.
    It drinks sweet nectar with a long tube like a straw. Soon it will lay eggs of its own.`,
    [['*A butterfly changes in four stages', 'butterfly|stage|change|four'], ['It starts as an egg', 'egg'], ['A caterpillar eats and grows', 'caterpillar|eat|grow'], ['It changes inside a chrysalis', 'chrysalis'], ['The butterfly flies to flowers', 'flies|flower|wing']],
    [['What is the hard case around the caterpillar called?', 'chrysalis'], ['Why does the butterfly wait before it flies?', 'wet|dry|wing|crumpled']]),

  p('healthy-teeth', 'Taking Care of Your Teeth', 2, 'nonfiction', `
    Your teeth help you bite, chew, and talk. They also help you smile! That is why it is important to take care of them.
    Germs called plaque stick to your teeth. Plaque likes sugar. When it eats sugar, it makes acid. The acid can make holes in your teeth. These holes are called cavities.
    To keep teeth healthy, brush them two times every day. Brush for two minutes each time. That is about as long as singing a song two times!
    Floss to clean between your teeth, where a brush can not reach. Eat crunchy fruits and vegetables and drink water instead of soda.
    Visit a dentist to get your teeth checked. Then your smile will stay bright.`,
    [['*There are ways to keep your teeth healthy', 'teeth|healthy|care'], ['Plaque and sugar make cavities', 'plaque|sugar|cavities|acid|hole'], ['Brush two times a day for two minutes', 'brush|two'], ['Floss between teeth', 'floss|between'], ['Visit a dentist', 'dentist']],
    [['How many times a day should you brush?', 'two|2'], ['Why is drinking water better than soda for your teeth?', 'sugar|plaque|acid|cavit|hole']]),

  p('penguins', 'Penguins', 2, 'nonfiction', `
    Penguins are birds, but they can not fly. Instead, they are amazing swimmers. Their wings work like flippers to push them through the water.
    Most penguins live in the southern half of the world. Some live on ice near the South Pole, where it is very cold. Others live on warm, sunny beaches.
    Penguins have thick feathers and a layer of fat to stay warm. Their black and white colors help them hide. From above, their black backs look like the dark sea. From below, their white bellies look like the bright sky.
    Penguins eat fish, squid, and tiny shrimp called krill. Many penguins live in huge groups. They huddle close together to share warmth.`,
    [['*Penguins are birds that swim instead of fly', 'penguin|swim|fly'], ['Wings work like flippers', 'flipper|wing'], ['Feathers and fat keep them warm', 'feather|fat|warm'], ['Their colors help them hide', 'color|hide|black|white'], ['They eat fish and krill', 'fish|krill|squid']],
    [['What do penguins eat?', 'fish|squid|krill|shrimp'], ['Why do penguins huddle close together?', 'warm|warmth|cold']]),

  p('firefighters', 'A Day with Firefighters', 2, 'nonfiction', `
    Firefighters help keep people safe. They work at a fire station. Some firefighters stay at the station for a whole day and night. They eat, sleep, and train there.
    When an alarm rings, they move fast. They put on heavy coats, boots, and helmets. This gear protects them from heat and smoke.
    Then they jump on the fire truck. The truck carries hoses, ladders, and tanks of air. Firefighters use the ladders to reach high windows.
    But firefighters do more than put out fires. They help people who are hurt in car crashes. They rescue people from floods. They also visit schools to teach kids about fire safety.
    Remember: if there is a fire, get out and stay out!`,
    [['*Firefighters keep people safe', 'firefighter|safe'], ['They live and train at the station', 'station|train|sleep'], ['They wear gear that protects them', 'coat|boot|helmet|gear|protect'], ['The truck carries hoses and ladders', 'truck|hose|ladder'], ['They also help in crashes and floods', 'crash|flood|rescue|hurt']],
    [['What do firefighters use to reach high windows?', 'ladder'], ['Why do firefighters wear heavy coats and helmets?', 'heat|smoke|protect|safe|fire']]),

  p('ruby-bridges', 'Ruby Bridges', 2, 'biography', `
    In 1960, Ruby Bridges was six years old. She lived in New Orleans, Louisiana. At that time, Black children and white children had to go to separate schools.
    A judge said that had to change. Ruby was chosen to go to an all-white school called William Frantz Elementary.
    On her first day, crowds of angry people yelled at her. Four men walked with her to keep her safe. Ruby held her head up and walked inside.
    Many parents took their children out of the school. For most of that year, Ruby was the only student in her class. Her teacher, Mrs. Henry, taught her every day.
    Ruby never missed a day. She was brave, and she helped open the door for all children to learn together.`,
    [['*Ruby Bridges was a brave girl who helped end separate schools', 'ruby|school|brave|separate'], ['She was six in 1960', 'six|1960'], ['Angry crowds yelled at her', 'angry|crowd|yell'], ['Four men kept her safe', 'four men|safe'], ['Mrs. Henry taught her alone', 'henry|only|teacher']],
    [['How old was Ruby Bridges in 1960?', 'six|6'], ['Why was it brave for Ruby to keep going to school?', 'angry|yell|crowd|scared|alone|only']]),

  p('roberto-clemente', 'Roberto Clemente', 2, 'biography', `
    Roberto Clemente grew up in Puerto Rico. As a boy, he did not have a real baseball bat. He used a stick and a ball made of old socks and string.
    Roberto practiced every day. He grew up to play for the Pittsburgh Pirates. He was a great hitter, and he had one of the strongest throwing arms in the game.
    In 1972, he got his three thousandth hit. Only a few players had ever done that.
    Roberto also loved to help people. He gave his time and money to children and families in need. When an earthquake hit the country of Nicaragua, he flew to bring them food and medicine.
    Sadly, his plane crashed. People still remember him as a hero on and off the field.`,
    [['*Roberto Clemente was a great baseball player who helped people', 'baseball|roberto|clemente|help'], ['He practiced with a stick as a boy', 'stick|sock|practice'], ['He played for the Pirates', 'pirates|pittsburgh'], ['He got 3,000 hits', 'thousand|hit'], ['He flew to help after an earthquake', 'earthquake|nicaragua|food|medicine']],
    [['What team did Roberto Clemente play for?', 'pirates|pittsburgh'], ['Why do people call him a hero off the field?', 'help|food|medicine|earthquake|gave|families|children']]),

  p('george-washington-carver', 'The Plant Doctor', 2, 'biography', `
    George Washington Carver was born enslaved in Missouri, a little before slavery ended. As a boy, he was often sick, so he could not work in the fields. Instead, he spent his time in the woods, looking at plants.
    He grew a secret garden and cared for every plant. Neighbors called him the plant doctor.
    George worked hard to go to school. Later, he became a teacher and scientist at a college in Alabama.
    He saw that farmers grew cotton year after year, and it made the soil weak. He taught them to plant peanuts and sweet potatoes. These plants helped make the soil healthy again.
    He found hundreds of ways to use peanuts, from food to ink. He spent his life helping farmers.`,
    [['*George Washington Carver was a scientist who helped farmers', 'scientist|farmer|help|george'], ['He loved plants as a boy', 'plant|garden|woods'], ['People called him the plant doctor', 'plant doctor'], ['Cotton made soil weak', 'cotton|soil|weak'], ['He taught them to grow peanuts and sweet potatoes', 'peanut|sweet potato']],
    [['What did neighbors call George?', 'plant doctor'], ['Why did George tell farmers to plant peanuts?', 'soil|healthy|cotton|weak']]),

  p('stone-soup', 'Stone Soup', 2, 'folktale', `
    A hungry traveler came to a small village. He knocked on doors, but everyone said, "We have no food to share."
    So the traveler filled a big pot with water and set it over a fire. He dropped in a smooth stone. "What are you making?" asked a girl.
    "Stone soup," he said. "It is delicious, but it would be even better with a carrot." The girl ran home and brought a carrot.
    "And maybe an onion," said the traveler. A man brought an onion. Others brought potatoes, beans, and salt.
    Soon the pot was full and bubbling. The whole village sat down together and ate the best soup they ever had.
    "And all from a stone," they said. The traveler smiled. He knew the secret was sharing.`,
    [['*A traveler got a village to share and make soup', 'soup|share|village|traveler'], ['People said they had no food', 'no food'], ['He started with a stone in water', 'stone|pot|water'], ['Everyone added something', 'carrot|onion|potato|bean'], ['They ate together', 'ate|together']],
    [['What did the traveler drop in the pot first?', 'stone'], ['What was the real secret of the soup?', 'shar|together|everyone']]),

  p('town-country-mouse', 'Town Mouse and Country Mouse', 2, 'folktale', `
    Country Mouse lived in a cozy hole in a field. One day her cousin, Town Mouse, came to visit. Country Mouse served seeds, corn, and a bit of cheese.
    "This is plain food," said Town Mouse. "Come to the city with me. I eat like a king!"
    So they went to the city. Town Mouse lived in a fancy house. On the table were cakes, fruit, and big pieces of cheese.
    The mice began to eat. Suddenly, the door banged open. A huge cat leaped into the room! The mice ran and hid in a crack in the wall, shaking.
    "I am going home," said Country Mouse. "I would rather eat plain food in peace than fancy food in fear."`,
    [['*Country Mouse decided she liked her quiet home better', 'country mouse|home|quiet|peace'], ['Town Mouse thought her food was plain', 'plain'], ['The city had fancy food', 'fancy|cake|cheese'], ['A cat scared them', 'cat'], ['Country Mouse went home', 'home']],
    [['What scared the mice in the city?', 'cat'], ['Why did Country Mouse go home?', 'safe|peace|fear|cat|scared|afraid']]),

  p('crow-pitcher', 'The Thirsty Crow', 2, 'folktale', `
    It had not rained in a long time. A crow flew over the dry land, looking for water. She was very thirsty.
    At last, she saw a tall pitcher in a garden. She flew down and looked inside. There was a little water at the very bottom.
    The crow pushed her beak in, but she could not reach the water. She tried to tip the pitcher over, but it was too heavy.
    Then she had an idea. She picked up a small stone and dropped it into the pitcher. Plop! She dropped another, and another.
    With each stone, the water rose a little higher. Soon it was near the top. The crow drank and drank. Thinking hard had worked better than pushing hard.`,
    [['*A thirsty crow found a smart way to drink', 'crow|thirsty|drink|water'], ['The water was too low to reach', 'reach|bottom|low'], ['She could not tip the pitcher', 'tip|heavy'], ['She dropped stones in', 'stone|drop'], ['The water rose and she drank', 'rose|higher|drank']],
    [['What did the crow drop into the pitcher?', 'stone'], ['What lesson does the story teach?', 'think|smart|idea|try|give up|clever']]),

  p('night-sounds', 'Night Sounds', 2, 'poetry', `
    When I am tucked in bed at night and Mom has turned off the light, I close my eyes and listen near to all the sounds that I can hear.
    The fridge hums low down in the hall. A clock goes tick upon the wall. Outside, a car goes swishing by. A dog barks once, then gives a sigh.
    The wind taps branches on the glass. Crickets chirp out in the grass. A train blows far away, so small, it hardly makes a sound at all.
    My sister breathes in the next bed, slow and soft, a sleepy-head. And one by one, the sounds grow deep, and I drift off, and fall asleep.`,
    [['*A child listens to sounds at night before falling asleep', 'sound|night|listen|asleep'], ['The fridge and clock', 'fridge|clock'], ['A car and a dog outside', 'car|dog'], ['Wind, crickets and a train', 'wind|cricket|train'], ['The sister sleeping', 'sister']],
    [['What chirps out in the grass?', 'cricket'], ['How does the child feel at the end of the poem?', 'sleepy|calm|tired|relaxed|safe']]),

  p('rainy-recess', 'Indoor Recess', 2, 'poetry', `
    The rain came down at half past ten. "Indoor recess!" groaned the class. Then Ms. Price pulled out the games, and we all forgot the soggy grass.
    Jada built a tower tall, block on block up to the sky. Sam and Theo played a game where you roll a dice and try.
    I drew a dragon, green and red, with spiky wings and smoky breath. Pete read comics on the rug and laughed so hard he lost his breath.
    We danced a silly freeze-dance song. We stopped like statues, still and straight. When the bell rang, we all said, "Wait! Indoor recess is just great!"`,
    [['*The class had fun at indoor recess on a rainy day', 'rain|recess|indoor'], ['Jada built a tower', 'tower|jada|block'], ['The child drew a dragon', 'dragon|drew'], ['Pete read comics', 'comic|pete'], ['They did a freeze dance', 'dance|freeze|statue']],
    [['What did the child draw?', 'dragon'], ['How did the class feel about indoor recess at first and at the end?', 'groan|great|fun|happy|sad|liked|changed']]),
];
