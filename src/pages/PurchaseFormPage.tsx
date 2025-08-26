import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { categories, units, getMarketLocations, compressImage, PurchaseItem } from "@/lib/catalog";
import { PRODUCTS } from "@/lib/products";
import { addToCart } from "@/lib/cart";
import { uploadPhoto } from "@/lib/uploadPhoto";

interface PurchaseFormPageProps {
  category: string;
  onSave: () => void;
}

export function PurchaseFormPage({ category, onSave }: PurchaseFormPageProps) {
  const [formData, setFormData] = useState({
    productName: '',
    subcategory: '',
    quantity: '',
    unit: 'kg' as const,
    pricePerUnit: '',
    location: '',
    customLocation: ''
  });
  
  const [photoEnabled, setPhotoEnabled] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoDriveId, setPhotoDriveId] = useState<string>('');
  const [photoDriveLink, setPhotoDriveLink] = useState<string>('');
  const [totalAmount, setTotalAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const categoryData = categories[category as keyof typeof categories];
  const marketLocations = getMarketLocations();

  // Autocomplete suggestions (last 10 by subcategory — сейчас без подкатегорий: ALL)
  const SUGGESTIONS_STORAGE_KEY = 'product_suggestions';
  type SuggestionsMap = Record<string, string[]>;
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const buildKey = () => `${categoryData.title}::ALL`;
  const loadSuggestions = (): SuggestionsMap => {
    try {
      const raw = localStorage.getItem(SUGGESTIONS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return typeof parsed === 'object' && parsed ? (parsed as SuggestionsMap) : {};
    } catch {
      return {};
    }
  };
  const saveSuggestions = (map: SuggestionsMap) => {
    try { localStorage.setItem(SUGGESTIONS_STORAGE_KEY, JSON.stringify(map)); } catch {}
  };
  useEffect(() => { const map = loadSuggestions(); setSuggestions(map[buildKey()] || []); }, [categoryData.title]);

  // Автоподсчёт суммы
  useEffect(() => {
    const quantity = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.pricePerUnit) || 0;
    setTotalAmount(quantity * price);
  }, [formData.quantity, formData.pricePerUnit]);

  // Загрузка фото: сжать → отправить в n8n → получить ссылку из Google Drive
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      const maxSizeKB = parseInt(import.meta.env.VITE_MAX_IMAGE_SIZE_KB || '800');
      const { file: compressedFile, dataUrl } = await compressImage(file, maxSizeKB);
      
      setPhotoFile(compressedFile);
      setPhotoPreview(dataUrl);

      // Отправляем в n8n (он уже загружает в Google Drive и возвращает публичную ссылку)
      try {
        const meta = {
          date: new Date().toISOString().slice(0,10),
          product: formData.productName,
          total: (parseFloat(formData.quantity) || 0) * (parseFloat(formData.pricePerUnit) || 0),
          location: formData.location === 'Інше' ? formData.customLocation : formData.location,
        };
        const result = await uploadPhoto(compressedFile, meta);
        setPhotoDriveId(result.fileId);
        setPhotoDriveLink(result.photoUrl);

        toast({
          title: "Фото додано",
          description: `Завантажено у Google Drive (${(compressedFile.size/1024).toFixed(1)} КБ)`,
        });
      } catch (err) {
        console.error('n8n upload failed', err);
        toast({
          title: "Фото додано",
          description: `Локальний попередній перегляд є. Завантаження у хмару не вдалося.`,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Помилка",
        description: "Не вдалося обробити фото",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemovePhoto = async () => {
    // Просто очищаем локальное состояние (удаление в Drive не делаем)
    setPhotoFile(null);
    setPhotoPreview('');
    setPhotoDriveId('');
    setPhotoDriveLink('');
  };

  const handleSave = async () => {
    // Валидация
    if (!formData.productName.trim()) {
      toast({ title: "Помилка", description: "Введіть назву товару", variant: "destructive" });
      return;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      toast({ title: "Помилка", description: "Введіть правильну кількість", variant: "destructive" });
      return;
    }
    if (!formData.pricePerUnit || parseFloat(formData.pricePerUnit) <= 0) {
      toast({ title: "Помилка", description: "Введіть правильну ціну", variant: "destructive" });
      return;
    }
    if (photoEnabled && !photoFile) {
      toast({ title: "Помилка", description: "Додайте фото або вимкніть цю опцію", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);
      const location = formData.location === 'Інше' ? formData.customLocation : formData.location;
      
      const item: PurchaseItem = {
        id: crypto.randomUUID(),
        category: categoryData.title,
        subcategory: formData.subcategory,
        productName: formData.productName,
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        pricePerUnit: parseFloat(formData.pricePerUnit),
        totalAmount,
        location,
        photoFile,
        photoDataUrl: photoPreview || undefined,
        photoDriveId: photoDriveId || undefined,
        photoDriveLink: photoDriveLink || undefined,
        timestamp: new Date().toISOString()
      };

      addToCart(item);

      // Сохраняем подсказки (до 10 последних)
      if (formData.productName.trim()) {
        const map = loadSuggestions();
        const key = buildKey();
        const existing = map[key] || [];
        const next = [formData.productName.trim(), ...existing.filter(s => s.toLowerCase() !== formData.productName.trim().toLowerCase())].slice(0, 10);
        map[key] = next;
        saveSuggestions(map);
      }

      toast({
        title: "Додано в кошик!",
        description: `"${formData.productName}" додано до кошика`,
      });

      // Сброс формы
      setFormData({
        productName: '',
        subcategory: '',
        quantity: '',
        unit: 'kg',
        pricePerUnit: '',
        location: '',
        customLocation: ''
      });
      setPhotoEnabled(false);
      setPhotoFile(null);
      setPhotoPreview('');
      setPhotoDriveId('');
      setPhotoDriveLink('');

      onSave();
    } catch (error) {
      toast({
        title: "Помилка",
        description: error instanceof Error ? error.message : "Не вдалося зберегти",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 pb-20 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-foreground">
          Нова закупівля
        </h2>
        <p className="text-muted-foreground">
          {categoryData.title}
        </p>
      </div>

      <Card className="bg-card shadow-card">
        <div className="p-6 space-y-6">
          {/* Product name */}
          <div className="space-y-2">
            <Label htmlFor="productName" className="text-card-foreground font-medium">
              Назва товару
            </Label>
            <Input
              id="productName"
              value={formData.productName}
              onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
              placeholder="Наприклад: Помідори червоні"
              className="bg-background border-input"
              list="productSuggestions"
            />
            <datalist id="productSuggestions">
              {[...new Set([...PRODUCTS, ...suggestions])].slice(0, 100).map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity" className="text-card-foreground font-medium">
              Кількість
            </Label>
            <Input
              id="quantity"
              type="number"
              step="0.1"
              min="0"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
              placeholder="0"
              className="bg-background border-input"
            />
          </div>

          {/* Unit of measurement */}
          <div className="space-y-2">
            <Label className="text-card-foreground font-medium">
              Одиниця виміру
            </Label>
            <Select 
              value={formData.unit} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value as any }))}
            >
              <SelectTrigger className="bg-background border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {units.map((unit) => (
                  <SelectItem key={unit.value} value={unit.value}>
                    {unit.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Price per unit */}
          <div className="space-y-2">
            <Label htmlFor="pricePerUnit" className="text-card-foreground font-medium">
              Ціна за одиницю, ₴
            </Label>
            <Input
              id="pricePerUnit"
              type="number"
              step="0.01"
              min="0"
              value={formData.pricePerUnit}
              onChange={(e) => setFormData(prev => ({ ...prev, pricePerUnit: e.target.value }))}
              placeholder="0.00"
              className="bg-background border-input"
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="text-card-foreground font-medium">
              Локація
            </Label>
            <Select 
              value={formData.location} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, location: value }))}
            >
              <SelectTrigger className="bg-background border-input">
                <SelectValue placeholder="Оберіть локацію" />
              </SelectTrigger>
              <SelectContent>
                {marketLocations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom location input */}
          {formData.location === 'Інше' && (
            <div className="space-y-2">
              <Label htmlFor="customLocation" className="text-card-foreground font-medium">
                Вкажіть локацію
              </Label>
              <Input
                id="customLocation"
                value={formData.customLocation}
                onChange={(e) => setFormData(prev => ({ ...prev, customLocation: e.target.value }))}
                placeholder="Введіть назву локації"
                className="bg-background border-input"
              />
            </div>
          )}

          {/* Photo toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-card-foreground font-medium">
                Додати фото
              </Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={photoEnabled}
                  onCheckedChange={setPhotoEnabled}
                />
              </div>
            </div>
          </div>

          {/* Photo upload */}
          {photoEnabled && (
            <div className="space-y-2">
              {!photoPreview ? (
                <div>
                  <Label htmlFor="photo" className="text-card-foreground font-medium">
                    Фото товару
                  </Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="bg-background border-input file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="text-card-foreground font-medium">
                    Фото товару
                  </Label>
                  <div className="space-y-2">
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="Попередній перегляд"
                        className="w-full h-48 object-cover rounded-md border border-border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={handleRemovePhoto}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                    
                    {photoDriveLink && (
                      <div className="text-sm">
                        <Label className="text-card-foreground font-medium">
                          Посилання на Google Drive:
                        </Label>
                        <a
                          href={photoDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block mt-1 text-primary hover:underline break-all"
                        >
                          {photoDriveLink}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Total amount (read-only) */}
          <div className="space-y-2">
            <Label className="text-card-foreground font-medium">
              Загальна сума, ₴
            </Label>
            <div className="p-3 bg-muted border border-border rounded-md">
              <span className="text-xl font-bold text-primary">
                {totalAmount.toFixed(2)} ₴
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Action button */}
      <div>
        <Button 
          onClick={handleSave}
          disabled={isLoading}
          className="w-full h-12 bg-gradient-primary hover:shadow-button font-semibold"
        >
          <Save className="mr-2" size={18} />
          {isLoading ? 'Збереження...' : 'Зберегти в кошик'}
        </Button>
      </div>
    </div>
  );
}
