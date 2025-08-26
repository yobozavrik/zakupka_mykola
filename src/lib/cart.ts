// src/lib/cart.ts
import { PurchaseItem, units } from './catalog';

const CART_STORAGE_KEY = 'purchase_cart';

export const getCartItems = (): PurchaseItem[] => {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    const items = JSON.parse(stored);
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return [];
  }
};

export const addToCart = (item: PurchaseItem): void => {
  try {
    const currentItems = getCartItems();
    const updatedItems = [...currentItems, item];
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
  } catch (error) {
    console.error('Error saving to cart:', error);
    throw new Error('Не вдалося зберегти в кошик');
  }
};

export const removeFromCart = (itemId: string): void => {
  try {
    const currentItems = getCartItems();
    const updatedItems = currentItems.filter(item => item.id !== itemId);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw new Error('Не вдалося видалити з кошика');
  }
};

export const clearCart = (): void => {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing cart:', error);
  }
};

export const getCartTotal = (): number => {
  const items = getCartItems();
  return items.reduce((total, item) => total + item.totalAmount, 0);
};

/**
 * Батч-відправка усіх позицій одним запитом у n8n.
 * n8n: Webhook -> Item Lists (Split Out Items: rows) -> Google Sheets (Append Row, Map Automatically)
 */
export const sendCartToN8N = async (): Promise<void> => {
  const env: any = import.meta.env;

  // Підтримуємо два ключі, щоб не промахнутись
  const webhookUrl =
    (env?.VITE_N8N_WEBHOOK_URL as string)?.trim?.() ||
    (env?.VITE_N8N_WEBHOOK as string)?.trim?.() ||
    '';

  if (!webhookUrl) {
    throw new Error('N8N webhook URL не налаштований');
  }

  const items: PurchaseItem[] = getCartItems();
  if (!items.length) {
    throw new Error('Кошик порожній');
  }

  // Хто заповнює поля користувача (ID/Імʼя)
  const userId =
    (env?.VITE_USER_ID as string)?.trim?.() ||
    localStorage.getItem('userId') ||
    '1';

  const userName =
    (env?.VITE_USER_NAME as string)?.trim?.() ||
    localStorage.getItem('userName') ||
    'manager';

  // Формуємо масив рядків з ключами = назвам колонок у Google Sheets
  const rows = items.map((item) => {
    const d = new Date(item.timestamp);
    const dateStr = d.toISOString().split('T')[0];
    const timeStr = d.toLocaleTimeString('uk-UA', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const unitLabel = (units.find(u => u.value === item.unit)?.label) || item.unit;

    return {
      'Дата': dateStr,
      'Час': timeStr,
      'ID користувача': userId,      // окрема колонка під ID
      'username': userName,           // наступна колонка під Імʼя
      'Категорія': item.category,
      'Підкатегорія': item.subcategory || '',
      'Назва': item.productName,
      'Вага, кг': item.quantity,
      'Одиниця виміру': unitLabel,
      'Ціна': item.pricePerUnit,
      'Загальна': item.totalAmount,
      'Локація': item.location || '',
      'Посилання на фото': item.photoDriveLink || item.photoDataUrl || '',
    };
  });

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rows }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
};
