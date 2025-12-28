// src/context/BrandContext.tsx
import { createContext, useReducer } from "react";

export type RecipeBatchFormState = {
    recipeId: number;
    name: string;
    quantity: string;
    realWeightAmount: string;
    realWeightUnit: string;
    realVolume: string;
    realVolumeUnit: string;
    loss: string;
    notes: string;

};

const initialRecipeBatchState: RecipeBatchFormState = {
    recipeId: null,
    name: '',
    quantity: '',
    realWeightAmount: '',
    realWeightUnit: '',
    realVolume: '',
    realVolumeUnit: '',
    loss: '',
    notes: '',
};

type RecipeBatchAction =
  | { type: "SET_FIELD"; field: keyof RecipeBatchFormState; value: any }
  | { type: "RESET" };

function recipeBatchReducer(
  state: RecipeBatchFormState,
  action: RecipeBatchAction
): RecipeBatchFormState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "RESET":
      return initialRecipeBatchState;
    default:
      return state;
  }
}

export const RecipeBatchFormContext = createContext<
  RecipeBatchFormState & { setField: <K extends keyof RecipeBatchFormState>(field: K, value: RecipeBatchFormState[K]) => void; resetForm: () => void }
>({} as any);

export function RecipeBatchFormProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(recipeBatchReducer, initialRecipeBatchState);
  const setField = <K extends keyof RecipeBatchFormState>(field: K, value: RecipeBatchFormState[K]) =>
    dispatch({ type: "SET_FIELD", field, value });
  
  const resetForm = () => dispatch({ type: "RESET" });


  return (
    <RecipeBatchFormContext.Provider value={{ ...state, setField, resetForm }}>
      {children}
    </RecipeBatchFormContext.Provider>
  );
}
 