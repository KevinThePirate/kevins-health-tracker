// Estimated values per portion, for trend tracking (not label-exact).
// name~aliases;grams;kcal;protein;carbs;fat;fibre;sugar;satfat;salt g;iron mg;calcium mg;potassium mg;folate µg;B12 µg;zinc mg;magnesium mg;flags
// flags: a acidic, s spicy, x salty, r rough, f fizzy, w sweets/treat
// Foods only in food_lookup.json still work, with calories only.
export const NUTRIENTS = ['kcal','protein','carbs','fat','fibre','sugar','satfat','salt','iron','calcium','potassium','folate','b12','zinc','magnesium']

const RAW = `
meal prep~meal prep portion~kevin meal prep;450;675;40;78;20;9;7;5;2.4;3.5;60;800;110;0.8;4;100;x
red pesto pasta~emers pasta~red pesto pasta with mozzarella;300;570;25;68;22;4;6;9;1.4;2;230;330;30;1;2.5;70;x
porridge~oats~bowl of porridge;250;180;7;30;4;4;1;0.7;0;2;30;200;25;0;1.7;65;
porridge with milk~oats with milk;300;270;13;40;7;4;11;3;0.3;2;270;500;35;1;2.6;80;
overnight oats;250;330;17;45;9;6;13;3;0.3;2.5;250;450;40;0.8;2.5;90;
weetabix;40;136;4.5;26;0.8;4;1.6;0.2;0.1;4.8;10;150;68;0.8;1;40;
cornflakes with milk~bowl of cornflakes~cornflakes;230;210;8;38;2.5;1;9;1.4;0.6;4;160;250;80;1.4;1;25;
granola with milk~granola;180;330;11;44;12;5;14;3;0.3;2.5;170;350;40;0.6;2;80;w
muesli with milk~muesli;200;300;11;48;7;5;17;2;0.2;2.5;180;420;40;0.6;2;80;
brown bread~slice of brown bread~wholemeal bread;40;90;4;16;1;2.5;1.4;0.2;0.4;1;40;100;20;0;0.7;30;
white bread~slice of bread;40;95;3.3;18;0.8;1;1.3;0.2;0.4;0.6;60;50;15;0;0.3;9;
toast~slice of toast;35;95;4;17;1;2;1.5;0.2;0.4;0.9;40;90;18;0;0.6;25;r
toast with butter;45;150;4;17;8;2;1.6;4.5;0.5;0.9;42;95;18;0;0.6;25;r
bagel;90;250;10;48;1.5;2.5;5;0.3;1;2.3;90;110;90;0;0.9;30;
scone;80;300;6;44;11;1.5;10;5;1;1.2;110;110;20;0.1;0.5;15;
croissant;60;250;5;27;13;1.5;5;8;0.6;1;25;75;40;0.1;0.5;10;
tortilla wrap~wrap;60;180;5;30;4;2;1.5;1.5;0.8;1.2;60;80;20;0;0.4;15;
boiled egg~poached egg~egg;55;78;6.5;0.5;5.3;0;0.5;1.6;0.2;0.9;25;70;25;0.8;0.6;6;
fried egg~fried eggs;60;100;6.5;0.5;8;0;0.3;2;0.2;0.9;28;75;25;0.8;0.6;7;
scrambled eggs;130;220;14;2;17;0;1.5;6;0.8;1.7;80;170;40;1.5;1.3;14;
omelette;150;270;19;2;21;0;1.5;7;1;2.2;90;220;55;2;1.7;17;
rasher~bacon;30;80;7;0;6;0;0;2;1.2;0.3;3;110;1;0.3;0.8;7;x
sausage~pork sausage;45;130;6;5;10;0.3;0.6;3.5;0.8;0.6;40;100;2;0.5;0.8;9;x
black pudding;60;180;6;11;12;1;0.5;4.5;1.2;6;60;80;5;0.3;0.6;10;x
full irish breakfast;450;900;42;50;58;7;9;19;4.5;7;180;1100;110;2.5;5;100;x
baked beans~beans on the side;200;160;10;27;0.8;8;10;0.2;1.2;2.6;90;560;50;0;1.2;60;
beans on toast;270;350;18;62;3;12;13;0.7;2;4.5;170;750;90;0;2.3;100;
greek yogurt~greek yoghurt;150;145;13;6;8;0;6;5;0.15;0.1;180;230;20;0.8;0.8;17;
0% greek yogurt~fat free greek yogurt~protein yogurt;170;100;17;6;0.5;0;6;0.2;0.15;0.1;190;240;20;1;0.9;19;
yogurt~yoghurt;125;110;5;17;2.5;0;15;1.5;0.15;0.1;180;240;20;0.5;0.6;17;
cottage cheese;150;140;15;6;6;0;5;3.5;0.9;0.1;110;150;25;0.8;0.6;12;
cheese~cheddar~slice of cheese;30;120;7;0;10;0;0;6;0.5;0.1;220;25;8;0.7;1.1;9;x
mozzarella;100;250;18;2;19;0;1;12;0.7;0.3;400;75;10;1.5;2.8;20;
milk~glass of milk;250;160;8;12;9;0;12;5.5;0.25;0;300;390;15;2.2;1;27;
oat milk;250;120;2.5;16;5;2;8;0.5;0.25;0.3;300;100;5;1;0.3;15;
protein shake;330;160;25;10;3;1;6;1;0.3;2;350;500;30;1.5;2;60;
chicken breast~grilled chicken~chicken;130;200;40;0;4.5;0;0;1.2;0.2;0.9;15;440;10;0.4;1.3;38;
roast chicken;150;270;40;0;12;0;0;3.3;0.3;1.4;20;400;10;0.5;2.4;36;
chicken thigh;120;230;28;0;13;0;0;3.6;0.3;1.3;14;320;8;0.6;2.4;28;
turkey~turkey breast;120;160;36;0;2;0;0;0.6;0.2;1.2;15;360;10;1.5;2;35;
lean beef~lean mince~steak;150;290;40;0;14;0;0;6;0.3;3.9;15;520;15;3.5;8;35;
sirloin steak~ribeye steak;200;440;52;0;25;0;0;11;0.4;5;20;680;20;4;9;45;
pork chop;150;300;38;0;16;0;0;5.5;0.25;1.2;25;520;5;1;3.3;35;
ham~sliced ham~diced ham;60;70;11;1;2.5;0;1;0.9;1.3;0.5;5;180;3;0.4;1.2;12;x
salmon~salmon fillet;130;270;28;0;17;0;0;3.5;0.15;0.5;15;500;35;4;0.6;38;
smoked salmon;60;110;14;0;6;0;0;1.2;1.8;0.4;8;200;5;2;0.3;14;x
tuna~can of tuna;110;120;28;0;0.8;0;0;0.2;0.7;1.3;10;260;5;2.5;0.8;33;
mackerel;100;300;20;0;25;0;0;5;0.8;1.2;20;300;2;10;0.8;30;x
sardines;100;200;23;0;12;0;0;3;0.8;2.5;380;400;10;9;1.3;35;x
cod~white fish;150;150;34;0;1.5;0;0;0.3;0.3;0.3;25;520;15;2;0.8;45;
birdseye fish fillet~birds eye fish fillet~birdseye extra large fish fillet~battered fish fillet;150;315;16;24;17;1.5;1;2;1.1;0.8;30;350;15;1.2;0.6;30;x
fish fingers;110;240;13;21;11;1;1;1.2;0.9;0.8;40;250;15;1;0.5;25;x
tofu;150;190;20;4;11;2;1;1.5;0;4;500;200;40;0;2;70;
chickpeas;130;180;10;24;3.5;8;1;0.4;0.3;2.5;65;300;80;0;1.6;50;
lentils~cooked lentils;180;210;16;36;0.7;14;3;0.1;0;6;35;660;320;0;2.3;65;
kidney beans~mixed beans~black beans;130;150;10;22;0.8;9;3;0.1;0.4;2.6;45;450;80;0;1.2;50;
hummus;50;150;4;6;12;3;0.3;1.5;0.5;1.3;25;120;40;0;0.8;35;
peanut butter;20;120;5;3;10;1.5;1;2;0.2;0.4;10;140;15;0;0.6;32;
nuts~mixed nuts;30;180;5;6;16;2.5;1.3;2;0;0.9;30;200;20;0;1;60;r
almonds~handful of almonds;30;180;6;3;15;4;1.3;1.1;0;1.1;80;220;15;0;0.9;80;r
walnuts;30;200;4.5;2;20;2;0.8;1.8;0;0.9;30;130;30;0;0.9;47;r
pumpkin seeds;30;170;9;3;14;2;0.4;2.5;0;2.7;15;240;17;0;2.3;165;r
chia seeds;15;70;2.5;6;4.5;5;0;0.5;0;1.1;95;60;7;0;0.7;50;
flaxseed;15;80;3;4;6;4;0.2;0.5;0;0.9;38;120;13;0;0.7;59;
rice~boiled rice~basmati rice;180;240;5;52;0.6;0.8;0.1;0.1;0;0.4;18;60;5;0;0.8;20;
brown rice;180;230;5;48;1.8;3;0.5;0.4;0;0.9;18;150;7;0;1.2;75;
pasta~bowl of pasta;200;290;11;58;2;3.5;1.5;0.4;0;1.2;14;90;15;0;1;36;
wholewheat pasta;200;270;12;52;2;8;1.5;0.4;0;2.5;30;190;20;0;2.2;80;
noodles;180;250;8;48;3;2.5;1;0.6;0.5;1;20;80;10;0;0.6;25;
potato~potatoes~boiled potatoes;200;150;4;34;0.2;3.5;1.6;0;0;0.7;12;750;35;0;0.6;40;
baked potato~jacket potato;220;210;5.5;46;0.3;5;2.5;0.1;0;1.4;25;1100;55;0;0.7;55;
mashed potato;200;210;4;30;8;3;2.5;5;0.6;0.6;45;600;20;0.1;0.6;35;
sweet potato;180;160;3;37;0.2;6;12;0;0.1;1.2;55;760;20;0;0.5;45;
chips~french fries;200;500;7;66;23;6;1;3;0.6;1.4;30;1100;50;0;0.8;55;x
fish and chips~fish supper;450;900;35;90;45;8;3;6;2.2;2.5;90;1600;90;2;2;100;x
chicken fillet roll;250;560;30;65;19;3;5;4;2.3;3;150;500;70;0.3;2;60;x
ham sandwich~sandwich;180;360;20;42;12;4;5;4;2.2;2.5;150;350;50;0.5;2;50;
chicken sandwich;200;420;30;42;14;4;5;3;1.6;2.5;140;450;50;0.4;2;60;
chicken wrap;230;450;30;48;15;4;5;4;1.8;2.5;130;500;50;0.4;2;60;
burrito;350;650;32;80;22;9;5;8;2.5;4.5;200;800;90;0.8;4;100;s
burrito bowl;400;600;35;70;20;10;6;6;2.3;4;150;900;100;0.8;4;110;s
chicken curry~curry;400;500;32;25;30;4;10;12;2;3;80;700;40;0.6;3;70;s
curry and rice~chicken curry and rice;600;780;37;80;32;5;11;13;2.2;3.5;100;800;50;0.6;4;95;s
spaghetti bolognese~bolognese;450;550;30;65;18;6;11;6;1.5;4.5;90;900;50;2;5;90;a
lasagne;350;500;28;40;25;4;8;12;1.8;3;300;600;40;1.8;4;60;a
chilli con carne~chilli;350;420;30;30;19;9;9;7;1.6;5;80;950;70;2;5;90;sa
stir fry~chicken stir fry;350;380;33;25;16;5;12;3;2.2;2.5;70;750;60;0.5;2.5;70;
carbonara;350;650;27;60;33;3;3;13;1.8;2;180;330;40;1;3;60;x
pizza~pizza slice~slice of pizza~piece of pizza;107;285;12;36;10;2.5;4;4.5;1.3;1.5;190;180;60;0.4;1.4;24;x
burger~beef burger;250;530;28;40;29;2;8;11;2;4;120;450;60;2;5;45;x
cheeseburger~cheese burger;270;600;33;40;34;2;8;15;2.5;4;250;480;60;2.3;6;48;x
chicken burger;230;490;28;45;22;3;6;5;2;2;100;400;60;0.3;1.5;45;x
chicken nuggets;120;300;18;18;18;1;0;3;1.3;0.9;20;300;10;0.3;0.9;25;x
kebab~doner kebab;350;700;40;55;35;4;8;14;3.5;4;150;700;50;2;6;70;xs
chicken caesar salad;350;480;35;15;30;4;4;7;2;2.5;200;600;90;0.8;2.5;60;x
salad~side salad;150;40;2;6;0.5;2.5;4;0.1;0.1;1;50;350;70;0;0.3;20;
vegetable soup;300;150;4;22;4;5;9;0.8;1.8;1.5;60;600;50;0;0.7;35;x
chicken soup;300;180;12;18;6;2;4;1.5;2;1.2;40;400;30;0.2;1;25;x
tomato soup;300;170;4;24;7;3;15;1.5;1.8;1.2;50;600;30;0;0.5;30;a
lentil soup;300;230;13;34;4;9;6;0.8;1.8;4;50;650;120;0;1.6;55;x
spinach;80;20;2.3;0.5;0.3;2;0.3;0;0.1;2;110;400;120;0;0.5;60;
broccoli;80;28;2.5;2.5;0.5;2.3;1.3;0.1;0;0.8;38;260;60;0;0.4;18;
kale;80;30;2.5;3;0.8;3;1.5;0.1;0.1;1.2;120;360;60;0;0.4;30;
asparagus;80;20;2;3;0.2;1.7;1.5;0;0;1.7;20;180;110;0;0.5;11;
carrots~carrot;80;30;0.7;6;0.2;2.4;5;0;0.1;0.3;25;180;15;0;0.2;8;
peas;80;60;5;8;0.6;4.5;3;0.1;0;1.3;20;150;45;0;0.9;25;
sweetcorn~corn;80;70;2.5;14;1;2;4;0.2;0;0.4;3;170;30;0;0.5;20;
peppers~pepper;80;20;0.8;4;0.2;1.7;3.5;0;0;0.3;6;150;20;0;0.1;10;
mushrooms;80;15;2.5;0.3;0.4;1;0.2;0.1;0;0.4;5;280;20;0;0.5;8;
onion;80;30;0.9;6;0.1;1.4;5;0;0;0.2;20;120;15;0;0.2;8;
tomato;100;20;0.9;3.5;0.2;1.2;3;0;0;0.3;10;240;15;0;0.2;11;a
cucumber;80;10;0.6;1.5;0.1;0.6;1.4;0;0;0.2;15;120;8;0;0.2;10;
avocado~half avocado;75;120;1.5;1.5;11;5;0.4;2.3;0;0.4;8;360;60;0;0.5;22;
banana;120;105;1.3;27;0.4;3;14;0.1;0;0.3;6;420;24;0;0.2;32;
apple;160;85;0.5;21;0.2;4;17;0;0;0.2;10;180;5;0;0.1;9;a
pear;170;100;0.6;26;0.2;5;17;0;0;0.3;16;200;12;0;0.2;12;
blueberries;100;57;0.7;14;0.3;2.4;10;0;0;0.3;6;80;6;0;0.2;6;
melon~watermelon;200;60;1.2;15;0.3;0.8;12;0;0;0.5;14;220;6;0;0.2;20;
mango;150;100;1.2;25;0.6;2.5;22;0.1;0;0.2;16;250;65;0;0.1;15;a
grapes;100;70;0.7;18;0.2;0.9;16;0;0;0.4;10;190;2;0;0.1;7;a
strawberries;100;32;0.7;8;0.3;2;5;0;0;0.4;16;150;24;0;0.1;13;a
raspberries;100;52;1.2;12;0.7;6.5;4.4;0;0;0.7;25;150;21;0;0.4;22;a
orange;150;70;1.4;18;0.2;3.6;14;0;0;0.2;60;270;45;0;0.1;15;a
kiwi;75;45;0.8;11;0.4;2.3;7;0;0;0.2;26;230;19;0;0.1;13;a
pineapple;100;50;0.5;13;0.1;1.4;10;0;0;0.3;13;110;18;0;0.1;12;a
water~glass of water;250;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;
mug of tea~cup of tea~cups of tea~tea~tea with milk;300;15;0.8;1.2;0.7;0;1.2;0.4;0;0;30;90;5;0.2;0.1;8;
half mug of tea~half cup of tea;150;8;0.4;0.6;0.4;0;0.6;0.2;0;0;15;45;3;0.1;0;4;
mug of tea with honey~cup of tea with honey~cups of tea with honey~tea with honey;305;36;0.8;7;0.7;0;7;0.4;0;0;30;92;5;0.2;0.1;8;
half mug of tea with honey~half cup of tea with honey;155;23;0.4;4;0.4;0;4;0.2;0;0;15;46;3;0.1;0;4;
chamomile tea~herbal tea~green tea;300;2;0;0.4;0;0;0;0;0;0;5;30;4;0;0;3;
chamomile tea with honey~herbal tea with honey;305;23;0;6;0;0;6;0;0;0;5;32;4;0;0;3;
coffee~americano~small coffee~large coffee;300;10;0.5;1;0;0;0;0;0;0;8;200;5;0;0;15;a
coffee with milk~large coffee with milk;350;60;3;5;3;0;5;2;0.1;0;110;300;8;0.5;0.4;25;a
latte~flat white~cappuccino;350;160;9;13;8;0;13;5;0.2;0;300;500;15;1.3;1;35;a
hot chocolate;300;220;8;30;8;1.5;28;5;0.3;0.8;260;450;15;1;1.2;50;w
orange juice;200;90;1.4;21;0;0.4;18;0;0;0.2;22;300;40;0;0.1;20;a
can of coke~coke can~coca cola can~cola~coke;330;139;0;35;0;0;35;0;0;0;5;5;0;0;0;0;afw
bottle of coke~coke 500ml;500;210;0;53;0;0;53;0;0;0;8;8;0;0;0;0;afw
can of coke zero~coke zero~diet coke~coke zero can~diet cola;330;1;0;0;0;0;0;0;0;0;5;10;0;0;0;0;af
bottle of coke zero~coke zero 500ml;500;2;0;0;0;0;0;0;0;0;8;15;0;0;0;0;af
can of 7up~7up~7up can~can of sprite~sprite;330;135;0;33;0;0;33;0;0.1;0;5;5;0;0;0;0;afw
bottle of 7up~7up 500ml~bottle of sprite;500;205;0;50;0;0;50;0;0.15;0;8;8;0;0;0;0;afw
can of 7up free~7up zero~sprite zero;330;3;0;0;0;0;0;0;0.1;0;5;5;0;0;0;0;af
can of fanta orange~fanta~can of club orange~club orange~club lemon;330;140;0;34;0;0;34;0;0;0;10;30;0;0;0;0;afw
bottle of fanta orange~bottle of club orange;500;215;0;52;0;0;52;0;0;0;15;45;0;0;0;0;afw
can of monster~monster can~monster energy can;330;150;0;37;0;0;36;0;0.6;0;10;10;0;4;0;0;afw
bottle of monster~monster~monster 500ml~monster energy 500ml;500;226;0;56;0;0;55;0;0.9;0;15;15;0;6;0;0;afw
can of monster zero~monster zero ultra;500;15;0;4;0;0;0;0;0.9;0;15;15;0;6;0;0;af
red bull;250;113;0;27;0;0;27;0;0.2;0;30;5;0;5;0;0;afw
bottle of lucozade~lucozade;380;266;0;63;0;0;33;0;0.2;0;10;10;0;0;0;0;afw
pint of lager~pint~lager;568;230;1.7;17;0;0;1;0;0;0;25;150;30;0.2;0;35;af
guinness~pint of guinness;568;210;1.7;18;0;0.5;2;0;0;0.3;25;230;35;0.1;0;40;a
glass of wine~red wine~white wine;175;135;0.2;4;0;0;1;0;0;0.6;15;200;2;0;0.2;18;a
trek salted caramel protein flapjack~trek protein flapjack~trek salted caramel flapjack;50;218;9;24;9;2.5;13;3;0.3;1.2;40;200;20;0;0.9;40;w
trek flapjack~trek cocoa chaos flapjack~trek peanut butter flapjack~trek blueberry muffin flapjack~trek cocoa brownie flapjack;50;210;9;24;9;2.5;13;3;0.3;1.2;40;200;20;0;0.9;40;w
fulfill bar~fulfill protein bar~fulfil bar~fulfil protein bar~protein bar;55;194;20;19;7;6;2.5;3.5;0.4;1.5;180;200;40;0.8;2;50;w
kit kat;20;104;1.3;13;5;0.4;10;3;0;0.2;30;60;3;0.1;0.2;10;w
dairy milk~chocolate bar~cadbury bar;45;240;3.3;26;14;0.8;25;8;0.1;0.6;100;190;5;0.4;0.6;28;w
dark chocolate;25;145;2;8;11;3;6;6.5;0;2.8;15;180;3;0;0.8;55;w
mars bar;51;230;2;35;9;0.6;30;4;0.2;0.5;80;130;5;0.3;0.4;20;w
snickers;48;245;4.5;29;12;1;25;4.5;0.3;0.5;45;150;15;0.2;0.8;30;w
mrs mollys bar~mrs molly chocolate bar;50;270;3.5;29;16;0.8;28;9;0.1;0.7;100;200;5;0.4;0.6;30;w
crisps~tayto~bag of crisps~packet of crisps;35;180;2.2;18;11;1.5;0.8;1;0.5;0.5;10;400;20;0;0.4;20;xr
strawberry pencils~tesco strawberry pencils~fizzy strawberry pencils;50;165;2;37;1;0.5;23;0.3;0.2;0.2;5;5;0;0;0;2;aw
raspberry mushrooms~milk bottles sweets~jelly milk bottles~tesco sweets~jellies~jelly sweets~pick and mix sweets;50;165;3;37;0.3;0;27;0.1;0.1;0.1;5;5;0;0;0;2;w
haribo~bag of sweets~pick and mix;100;345;6;77;0.5;0;50;0.2;0.1;0.3;10;10;0;0;0;4;w
digestive biscuits~biscuit~biscuits;30;140;2;19;6;1;5;3;0.4;0.8;30;50;8;0;0.3;12;w
ice cream;100;207;3.5;24;11;0.7;21;7;0.2;0.1;128;200;5;0.4;0.7;14;w
rice cakes~rice cake;20;78;1.6;16;0.6;0.8;0.1;0.1;0.1;0.3;2;60;4;0;0.5;26;r
granola bar~cereal bar;40;180;3;25;7;2;11;3;0.3;0.9;25;130;10;0;0.6;30;w
`

const FLAG = { a: 'acidic', s: 'spicy', x: 'salty', r: 'rough', f: 'fizzy', w: 'sweets' }

export const FOODS = RAW.trim().split('\n').map(line => {
  const p = line.split(';')
  const [name, ...aliases] = p[0].split('~')
  const food = { name, aliases, grams: Number(p[1]), flags: [...(p[17] || '')].map(c => FLAG[c]) }
  NUTRIENTS.forEach((k, i) => { food[k] = Number(p[2 + i]) })
  return food
})
