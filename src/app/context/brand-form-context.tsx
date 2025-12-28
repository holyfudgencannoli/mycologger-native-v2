// src/context/BrandContext.tsx
import { createContext, useReducer } from "react";

export type BrandFormState = {
  brandName: string;
  brandWebsite: string;
};

const initialBrandState: BrandFormState = {
  brandName: "",
  brandWebsite: "",
};

type BrandAction =
  | { type: "SET_FIELD"; field: keyof BrandFormState; value: any }
  | { type: "RESET" };

function brandReducer(
  state: BrandFormState,
  action: BrandAction
): BrandFormState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "RESET":
      return initialBrandState;
    default:
      return state;
  }
}

export const BrandFormContext = createContext<
  BrandFormState & { setField: <K extends keyof BrandFormState>(field: K, value: BrandFormState[K]) => void; resetForm: () => void }
>({} as any);

export function BrandFormProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(brandReducer, initialBrandState);
  const setField = <K extends keyof BrandFormState>(field: K, value: BrandFormState[K]) =>
    dispatch({ type: "SET_FIELD", field, value });
  
  const resetForm = () => dispatch({ type: "RESET" });

  return (
    <BrandFormContext.Provider value={{ ...state, setField, resetForm }}>
      {children}
    </BrandFormContext.Provider>
  );
}
 