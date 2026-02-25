import placeholderImage from '@resources/images/picture.png';
import napoleon from '@resources/images/napoleon.jpg';
import redVelvet from '@resources/images/red_velvet.jpg';
import medovik from '@resources/images/medovik.jpg';
import ptichyeMoloko from '@resources/images/ptichye_moloko.jpg';
import truffel from '@resources/images/truffel.jpg';
import fruitParadise from '@resources/images/fruit_paradise.jpg';
import prague from '@resources/images/prague.jpg';
import cupcakes from '@resources/images/cupcakes.jpg';
import snickers from '@resources/images/snickers.jpg';
import carrotCake from '@resources/images/carrot_cake.jpg';
import nyCheesecake from '@resources/images/ny_cheesecake.jpg';
import raspberryMousse from '@resources/images/raspberry_mousse.jpg';
import smeshariki from '@resources/images/smeshariki.jpg';
import coffeeGlace from '@resources/images/coffee_glace.jpg';
import weddingCake from '@resources/images/wedding_cake.jpg';
import tiramisu from '@resources/images/tiramisu.jpg';
import kartoshka from '@resources/images/kartoshka.jpg';
import lemonCurd from '@resources/images/lemon_curd.jpg';
import blackForest from '@resources/images/black_forest.jpg';
import glutenFree from '@resources/images/gluten_free.jpg';

const imageMap = {
  'napoleon.jpg': napoleon,
  'red_velvet.jpg': redVelvet,
  'medovik.jpg': medovik,
  'ptichye_moloko.jpg': ptichyeMoloko,
  'truffel.jpg': truffel,
  'fruit_paradise.jpg': fruitParadise,
  'prague.jpg': prague,
  'cupcakes.jpg': cupcakes,
  'snickers.jpg': snickers,
  'carrot_cake.jpg': carrotCake,
  'ny_cheesecake.jpg': nyCheesecake,
  'raspberry_mousse.jpg': raspberryMousse,
  'smeshariki.jpg': smeshariki,
  'coffee_glace.jpg': coffeeGlace,
  'wedding_cake.jpg': weddingCake,
  'tiramisu.jpg': tiramisu,
  'kartoshka.jpg': kartoshka,
  'lemon_curd.jpg': lemonCurd,
  'black_forest.jpg': blackForest,
  'gluten_free.jpg': glutenFree,
};

export const getProductImageSync = (photo) => {
  if (!photo) return placeholderImage;
  return imageMap[photo] || placeholderImage;
};

