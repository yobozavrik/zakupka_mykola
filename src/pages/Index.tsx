import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { PurchasesPage } from "@/pages/PurchasesPage";
import { CartPage } from "@/pages/CartPage";
import { PurchaseFormPage } from "@/pages/PurchaseFormPage";

type AppState = 
  | { screen: 'main'; tab: 'purchases' | 'cart' }
  | { screen: 'purchase-form'; category: string };

const Index = () => {
  const [appState, setAppState] = useState<AppState>({ 
    screen: 'main', 
    tab: 'purchases' 
  });

  const handleCategorySelect = (category: string) => {
    setAppState({ screen: 'purchase-form', category });
  };

  const handleTabChange = (tab: 'purchases' | 'cart') => {
    setAppState({ screen: 'main', tab });
  };

  const handleBackToMain = () => {
    setAppState({ screen: 'main', tab: 'purchases' });
  };

  const handlePurchaseSave = () => {
    setAppState({ screen: 'main', tab: 'purchases' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <AppHeader
        title={
          appState.screen === 'main' 
            ? "Облік закупівель"
            : "Нова закупівля"
        }
        showBackButton={appState.screen === 'purchase-form'}
        onBack={handleBackToMain}
      />

      {/* Main content */}
      <main className="animate-fade-in">
        {appState.screen === 'main' && appState.tab === 'purchases' && (
          <PurchasesPage onCategorySelect={handleCategorySelect} />
        )}
        
        {appState.screen === 'main' && appState.tab === 'cart' && (
          <CartPage />
        )}
        
        {appState.screen === 'purchase-form' && (
          <PurchaseFormPage 
            category={appState.category}
            onSave={handlePurchaseSave}
          />
        )}
      </main>

      {/* Bottom navigation - only show on main screens */}
      {appState.screen === 'main' && (
        <BottomNavigation
          activeTab={appState.tab}
          onTabChange={handleTabChange}
        />
      )}
    </div>
  );
};

export default Index;
