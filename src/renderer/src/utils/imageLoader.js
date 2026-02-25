import placeholderImage from '@resources/images/picture.png';
import img1 from '@resources/images/1.JPG';
import img2 from '@resources/images/2.JPG';
import img3 from '@resources/images/3.JPG';
import img4 from '@resources/images/4.JPG';
import img5 from '@resources/images/5.JPG';
import img6 from '@resources/images/6.JPG';
import img7 from '@resources/images/7.JPG';
import img8 from '@resources/images/8.JPG';
import img9 from '@resources/images/9.JPG';
import img10 from '@resources/images/10.JPG';

const imageMap = {
  '1.jpg': img1,
  '2.jpg': img2,
  '3.jpg': img3,
  '4.jpg': img4,
  '5.jpg': img5,
  '6.jpg': img6,
  '7.jpg': img7,
  '8.jpg': img8,
  '9.jpg': img9,
  '10.jpg': img10
};

export const getProductImageSync = (photo) => {
  if (!photo) return placeholderImage;
  return imageMap[photo] || placeholderImage;
};

