import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getCartItems, removeFromCart, clearCart, getCartTotal, sendCartToN8N } from '@/lib/cart';
import { PurchaseItem } from '@/lib/catalog';

export function CartPage() {
  const [cartItems, setCartItems] = useState<PurchaseItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadCartItems();
  }, []);

  const loadCartItems = () => {
    setCartItems(getCartItems());
  };

  const handleRemoveItem = (itemId: string) => {
    try {
      removeFromCart(itemId);
      loadCartItems();
      toast({
        title: "Видалено",
        description: "Товар видалено з кошика",
      });
    } catch (error) {
      toast({
        title: "Помилка",
        description: error instanceof Error ? error.message : "Не вдалося видалити товар",
        variant: "destructive"
      });
    }
  };

  const handleSendToLedger = async () => {
    if (cartItems.length === 0) {
      toast({
        title: "Помилка",
        description: "Кошик порожній",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      await sendCartToN8N();
      clearCart();
      loadCartItems();
      toast({
        title: "Надіслано ✓",
        description: `${cartItems.length} товарів відправлено в облік`,
      });
    } catch (error) {
      toast({
        title: "Помилка мережі",
        description: error instanceof Error ? error.message : "Не вдалося відправити дані",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = getCartTotal();

  if (cartItems.length === 0) {
    return (
      <div className="p-4 pb-20 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Кошик
          </h2>
          <p className="text-muted-foreground">
            Кошик порожній
          </p>
        </div>
        
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🛒</div>
          <p className="text-lg text-muted-foreground">
            Додайте товари до кошика
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-20 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-foreground">
          Кошик
        </h2>
        <p className="text-muted-foreground">
          {cartItems.length} товарів • {totalAmount.toFixed(2)} ₴
        </p>
      </div>

      <div className="space-y-4">
        {cartItems.map((item) => (
          <Card key={item.id} className="bg-card shadow-card">
            <div className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-card-foreground">
                    {item.productName}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {item.category}
                    {item.subcategory && ` • ${item.subcategory}`}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleRemoveItem(item.id)}
                  className="ml-2 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 size={16} />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Кількість:</span>
                  <p className="font-medium">
                    {item.quantity} {item.unit}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Ціна за одиницю:</span>
                  <p className="font-medium">
                    {item.pricePerUnit.toFixed(2)} ₴
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Сума:</span>
                  <p className="font-bold text-primary">
                    {item.totalAmount.toFixed(2)} ₴
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Локація:</span>
                  <p className="font-medium">
                    {item.location || 'Не вказано'}
                  </p>
                </div>
              </div>

              {item.photoDataUrl && (
                <div className="mt-3">
                  <span className="text-sm text-muted-foreground">Фото:</span>
                  <div className="mt-1">
                    <img
                      src={item.photoDataUrl}
                      alt="Товар"
                      className="w-20 h-20 object-cover rounded-md border border-border"
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="sticky bottom-20 bg-background/95 backdrop-blur-sm p-4 -mx-4 border-t border-border">
        <div className="mb-4 text-center">
          <p className="text-lg font-bold text-foreground">
            Загальна сума: {totalAmount.toFixed(2)} ₴
          </p>
        </div>
        
        <Button
          onClick={handleSendToLedger}
          disabled={isLoading}
          className="w-full h-12 bg-gradient-primary hover:shadow-button font-semibold"
        >
          <Send className="mr-2" size={18} />
          {isLoading ? 'Відправляю...' : 'Відправити всі в облік'}
        </Button>
      </div>
    </div>
  );
}