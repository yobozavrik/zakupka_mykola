export type Unit =
  | 'kg' | 'piece' | 'pack' | 'box' | 'bunch' | 'other';

export interface PurchaseItem {
  id: string;
  category: string;
  subcategory?: string;
  productName: string;
  quantity: number;
  unit: Unit;
  pricePerUnit: number;
  totalAmount: number;
  location?: string;
  photoFile?: File | null;
  photoDataUrl?: string;
  photoDriveId?: string;
  photoDriveLink?: string;
  username?: string;
  timestamp: string;
}

export const categories = {
  vegetables: {
    title: 'Овочі',
    icon: '/icons/vegetables.png',
    subcategories: [
      'Коренеплоди',
      'Цибулеві',
      'Капустяні',
      'Пасльонові',
      'Гарбузові',
      'Зелень',
      'Гриби',
      'Інше'
    ]
  },
  fruits: {
    title: 'Фрукти',
    icon: '/icons/fruits.png',
    subcategories: [
      'Яблука/Груші',
      'Цитрусові',
      'Банани',
      'Ягоди',
      'Кісточкові',
      'Тропічні',
      'Сухофрукти',
      'Інше'
    ]
  },
  meat: {
    title: "М'ясо",
    icon: '/icons/meat.png',
    subcategories: [
      'Яловичина',
      'Свинина',
      'Курятина',
      'Індичка',
      'Риба',
      'Ковбаси',
      'Морепродукти',
      'Інше'
    ]
  },
  oilSpices: {
    title: 'Олія і спеції',
    icon: '/icons/oil-spices.png',
    subcategories: [
      'Олія',
      'Спеції',
      'Інше'
    ]
  },
  grains: {
    title: 'Сипучі',
    icon: '/icons/dry.png',
    subcategories: [
      'Крупи',
      'Бобові',
      'Борошно/Крохмаль',
      'Цукор',
      'Горіхи/Насіння',
      'Інше'
    ]
  },
  drinks: {
    title: 'Напої',
    icon: '/icons/drinks.png',
    subcategories: [
      'Вода',
      'Соки',
      'Алкоголь',
      'Інше'
    ]
  },
  dairy: {
    title: 'Молочна продукція',
    icon: '/icons/dairy.png',
    subcategories: [
      'Молоко',
      'Сметана',
      'Кефір',
      'Сир',
      'Масло',
      'Йогурт',
      'Творог',
      'Вершки',
      'Інше'
    ]
  },
  other: {
    title: 'Інше',
    icon: '/icons/other.png',
    subcategories: [
      'Пакування',
      'Одноразовий посуд',
      'Побутова хімія',
      'Кухонні розхідники',
      'Базові інгредієнти',
      'Вода/Лід',
      'Різне'
    ]
  }
} as const;

export const units: { value: Unit; label: string }[] = [
  { value: 'kg', label: 'кг' },
  { value: 'piece', label: 'шт' },
  { value: 'pack', label: 'упаковка' },
  { value: 'box', label: 'ящик' },
  { value: 'bunch', label: 'пучок' },
  { value: 'other', label: 'інше' }
];

export const getMarketLocations = (): string[] => {
  const locations = import.meta.env.VITE_MARKET_LOCATIONS ||
    'Калинівський ринок,Зелений ринок,Інше';
  return locations.split(',').map(l => l.trim());
};

export const compressImage = async (file: File, maxSizeKB: number = 800): Promise<{ file: File; dataUrl: string }> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      const maxWidth = 1200;
      const maxHeight = 1200;
      let { width, height } = img;

      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.8;
      let dataUrl = '';
      let blob: Blob | null = null;

      const tryCompress = () => {
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob((b) => {
          blob = b;
          if (blob && blob.size <= maxSizeKB * 1024) {
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve({ file: compressedFile, dataUrl });
          } else if (quality > 0.1) {
            quality -= 0.1;
            tryCompress();
          } else {
            const compressedFile = new File([blob!], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve({ file: compressedFile, dataUrl });
          }
        }, 'image/jpeg', quality);
      };

      tryCompress();
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};
