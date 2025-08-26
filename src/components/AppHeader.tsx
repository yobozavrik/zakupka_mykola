import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function AppHeader({ title, showBackButton = false, onBack }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="flex items-center h-14 px-4">
        {showBackButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mr-2 h-8 w-8 p-0 hover:bg-muted"
          >
            <ArrowLeft size={18} />
          </Button>
        )}
        
        <h1 className="text-lg font-semibold text-foreground flex-1">
          {title}
        </h1>
      </div>
    </header>
  );
}