import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GoogleDriveStatusProps {
  isReady: boolean;
  isLoading?: boolean;
}

export function GoogleDriveStatus({ isReady, isLoading }: GoogleDriveStatusProps) {
  if (isLoading) {
    return (
      <Badge variant="secondary" className="flex items-center gap-1">
        <AlertCircle size={12} />
        Завантаження...
      </Badge>
    );
  }

  if (isReady) {
    return (
      <Badge variant="default" className="flex items-center gap-1 bg-green-600">
        <CheckCircle size={12} />
        Google Drive готовий
      </Badge>
    );
  }

  return (
    <Badge variant="destructive" className="flex items-center gap-1">
      <XCircle size={12} />
      Google Drive недоступний
    </Badge>
  );
}
