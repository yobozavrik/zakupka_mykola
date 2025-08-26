import { ShoppingCart, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomNavigationProps {
  activeTab: 'purchases' | 'cart';
  onTabChange: (tab: 'purchases' | 'cart') => void;
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-soft">
      <div className="flex h-16">
        <button
          onClick={() => onTabChange('purchases')}
          className={cn(
            "flex-1 flex flex-col items-center justify-center space-y-1 transition-all duration-200",
            "hover:bg-muted/50 active:bg-muted",
            activeTab === 'purchases' 
              ? "text-primary bg-primary/5" 
              : "text-muted-foreground"
          )}
        >
          <ShoppingCart 
            size={20} 
            className={cn(
              "transition-all duration-200",
              activeTab === 'purchases' && "scale-110"
            )} 
          />
          <span className="text-xs font-medium">Закупівлі</span>
        </button>
        
        <button
          onClick={() => onTabChange('cart')}
          className={cn(
            "flex-1 flex flex-col items-center justify-center space-y-1 transition-all duration-200",
            "hover:bg-muted/50 active:bg-muted",
            activeTab === 'cart' 
              ? "text-primary bg-primary/5" 
              : "text-muted-foreground"
          )}
        >
          <ShoppingBag 
            size={20} 
            className={cn(
              "transition-all duration-200",
              activeTab === 'cart' && "scale-110"
            )} 
          />
          <span className="text-xs font-medium">Кошик</span>
        </button>
      </div>
    </div>
  );
}