/**
 * The cards from the road that a child of about six can act or guess, by stop. Small ones
 * comes along whole. A stop that is not in this list is left out when kids play.
 */
export const KIDS: Readonly<Record<string, readonly string[]>> = {
  december: [
    'Packing the car', 'Mattress on the roof', 'Flat tyre', 'Falling asleep in the car', 'Christmas tree', 'Father Christmas', 'Wrapping presents',
    'Fireworks', 'Thunderstorm', 'First rain', 'Swimming pool', 'Sunburn', 'Beach umbrella', 'Building a sandcastle', 'Fishing rod', 'Putting up a tent',
    'Watermelon', 'Cooldrink', 'Cousins', 'Family photo', 'Washing dishes', 'Hugging everyone goodbye', 'Are we there yet',
  ],
  'up-north': [
    'Marula tree', 'Weaving a basket', 'Bullfrog', 'Baobab', 'Goat', 'Donkey cart', 'Catching a chicken', 'Rooster at four in the morning', 'Fetching water',
    'Carrying water on your head', 'Carrying firewood', 'Milking a cow', 'Scarecrow', 'String of beads', 'Mosquito net', 'Football on sand',
    'Sleeping under the stars', 'Fish trap', 'Clay pot', 'Cooking on an open fire',
  ],
  wild: [
    'Elephant', 'Lion', 'Cheetah', 'Leopard', 'Giraffe', 'Zebra', 'Black rhino', 'Hippo', 'Crocodile', 'Springbok', 'Warthog', 'Meerkat', 'Porcupine', 'Hyena',
    'Baboon', 'Vervet monkey', 'Ostrich', 'Flamingo', 'Owl', 'Guinea fowl', 'Chameleon', 'Gecko', 'Scorpion', 'Seal', 'African penguin', 'Dolphin', 'Whale',
    'Tortoise', 'Bat', 'Buffalo', 'Toktokkie', 'Bow and arrow',
  ],
  work: [
    'Taxi driver', 'Farmer', 'Fisherman', 'Hairdresser', 'Barber', 'Nurse', 'Vet', 'Teacher', 'Police officer', 'Soldier', 'Firefighter', 'Truck driver', 'Train driver',
    'Mechanic', 'House painter', 'Baker', 'Waiter', 'Chef', 'Photographer', 'DJ', 'Goalkeeper', 'Street sweeper', 'Gardener', 'Beekeeper', 'Lifeguard',
  ],
  act: [
    'Chasing a goat out of the garden', 'Waiting for cows to cross the road', 'Taking a selfie with a giraffe', 'Running from bees', 'Chilli in your eye',
    'Scoring the winning goal', 'Missing a penalty', 'Barefoot on hot sand', 'Stepping on a thorn', 'Losing your hat in the wind', 'Getting your hair braided',
    'Shoes that are too small', 'Washing a dog', 'Hiding from visitors', 'Running after a taxi', 'Eating pap with your hands', 'Waving the Namibian flag',
    'Carrying two buckets of water', 'Celebrating a goal', 'Climbing a dune', 'Baboon stealing your lunch', 'Fighting over the front seat',
    'Bathing with one bucket', 'Hunting a mosquito at night',
  ],
  river: [
    'Crocodile at the washing spot', 'Hippo next to the canoe', 'Elephants crossing the road', 'Throwing out a fishing net', 'Fish bone stuck in your throat',
    'Barbel', 'Sweeping the yard', 'Washing clothes in the river', 'Carving a wooden elephant', 'Ngoma', 'Mango season', 'Poling a dugout canoe',
    'Tigerfish', 'Reed skirt', 'Ankle rattles',
  ],
  coast: [
    'Sandboarding down a dune', 'Dipping a toe in the cold sea', 'Quad biking', 'Camel ride', 'Kayaking with seals', 'Seal jumping onto the boat', 'Pelican',
    'Swakop fog', 'Sand in everything', 'Swakopmund lighthouse', 'Wearing a jersey in December', 'Pink salt pans', 'Coffee and cake', 'Casting from the beach',
    'Fishing all day, catching nothing', 'Harbour cranes', 'Shovel-snouted lizard',
  ],
  town: [
    'Taxi hooting for passengers', 'Car wash', 'Robot', 'Shopping trolley with one bad wheel', 'Dogs barking at night', 'Bus stop', 'Traffic jam', 'Selfie',
    'Taxi door that will not open', 'Pyjamas at the mall', 'Hair salon', 'Zoo Park', 'Taxi with a sound system', 'Football stadium', 'Moving house',
  ],
  music: [
    'Guitar', 'Air guitar', 'Piano', 'Drum solo', 'Whistling', 'Vuvuzela', 'Microphone', 'Headphones', 'Robot dance', 'Moonwalk', 'Gumboot dance', 'Slow dance',
    'Singing in the shower', 'Lullaby', 'Beatboxing', 'Dancing with a baby', 'Karaoke', 'Choir conductor', 'Pouncing Cat', 'Jerusalema', 'Tobetsa', 'Macarena',
    'Floss', 'Chicken dance', 'The worm', 'Penguin dance',
  ],
  farm: [
    'Windmill', 'Farm gate', 'Tractor', 'Riding a horse', 'Shearing a sheep', 'Counting sheep', 'Feeding a lamb with a bottle', 'Goat on the roof', 'Angry bull',
    'Chicken coop', 'Collecting eggs', 'Pig', 'Sheepdog', 'Dust storm', 'Wide-brimmed hat', 'Two-way radio', 'Pumpkin', 'Campfire', 'Stargazing',
    'Following tracks', 'Wheelbarrow', 'Chopping wood', 'Riding on the back of a bakkie',
  ],
  'growing-up': [
    'Tyre racing', 'Marbles', 'Skipping rope', 'Clapping game', 'Ndota', 'Inky pinky ponky', 'Fireball sweet', 'Tuck shop', 'NikNaks', 'Ice in a plastic bag',
    'Unmade bed', 'Ghost stories after lights out', 'School photo day', 'Sports day', 'Sack race', 'Barefoot football', 'Goalposts made of stones',
    'Going home with the ball', 'Bath in a plastic tub', 'Playing house', 'School jersey three sizes too big', 'Late for class', 'Skululu', 'Uma-dowa',
    'Ou wolf, ou wolf, hoe laat is dit',
  ],
  padkos: [
    'Boerewors roll', 'Vetkoek', 'Pap', 'Eating mopane worms', 'Fish and chips', 'Mielie on the cob', 'Peeling a boiled egg in the car', 'Packet of chips',
    'Chicken drumstick', 'Too much chilli', 'Burnt meat', 'Licking your fingers', 'Slap chips', 'Condensed milk from the tin', 'Cooler box', 'Stokbrood',
    'Braaibroodjie', 'Ginger beer', 'Russian', 'Koeksister',
  ],
};
