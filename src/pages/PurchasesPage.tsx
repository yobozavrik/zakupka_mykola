import { CategoryCard } from "@/components/CategoryCard";
import { categories } from "@/lib/catalog";
import { uploadPhoto } from "@/lib/uploadPhoto";


interface PurchasesPageProps {
  onCategorySelect: (category: string) => void;
}

export function PurchasesPage({ onCategorySelect }: PurchasesPageProps) {
    const items = [] as const;

  return (
    <div className="p-3 pb-16 space-y-3">
      <div className="text-center space-y-1">
        <h2 className="text-xl font-semibold text-foreground">Оберіть категорію</h2>
        <p className="text-sm text-muted-foreground">
          Виберіть категорію товару для додавання нової закупівлі
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
        <CategoryCard
          icon={'/icons/other.png'}
          label={'Почати закупку'}
          onClick={() => onCategorySelect('other')}
          className="aspect-square col-span-3"
        />
      </div>
    </div>
  );
}
