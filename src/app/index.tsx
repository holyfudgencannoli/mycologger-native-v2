import 'react-native-reanimated';
// import Navigation from '@features/Navigation/index.jsx';
import { Provider as PaperProvider } from 'react-native-paper';
import { ThemeProvider } from '@hooks/useTheme';
import { migrateDbIfNeeded } from '@db/migrations';
// import { SQLiteProvider } from "expo-sqlite";
import * as Form from 'custom_modules/react-native-forms/src'
import { ScreenPrimative } from '@components/screen-primative';
import { SQLiteDatabase, SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import Navigation from '@navigation';
import { Platform } from 'react-native';
import { FormStateProvider } from 'src/app/context/form-context';
import { BrandFormProvider } from 'src/app/context/brand-form-context';
import { VendorFormProvider } from 'src/app/context/vendor-form-context';
import { RecipeBatchFormProvider } from 'src/app/context/recipe-batch-form-context';
import { StrictMode } from 'react';
import DrizzleProvider from '@hooks/useDrizzle';

export default function App() {


	const handleInit = async (db: SQLiteDatabase) => {
        console.log("Initializing...")
		try {
			await migrateDbIfNeeded(db);
			console.log("✅ Migration complete!");
		} catch (err) { 
			console.error("❌ Migration failed:", err);
		} 
    }

	return (
        <SQLiteProvider databaseName='mycologger_v1.0.1_production.db' onInit={handleInit}>
            <DrizzleProvider>
                <FormStateProvider>
                    <BrandFormProvider>
                        <VendorFormProvider>
                            <RecipeBatchFormProvider>
                                <PaperProvider>
                                    <ThemeProvider>
                                        <Navigation />
                                    </ThemeProvider>
                                </PaperProvider>
                            </RecipeBatchFormProvider>
                        </VendorFormProvider>
                    </BrandFormProvider>
                </FormStateProvider>
            </DrizzleProvider>
        </SQLiteProvider>
	);
}

