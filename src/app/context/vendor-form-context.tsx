// src/context/VendorContext.tsx
import { createContext, useReducer } from "react";

export type VendorFormState = {
  phone: string;
  email: string;
  website: string;
  name: string;
  address: string;
  contactName: string;
};

const initialVendorState: VendorFormState = {
  phone: "",
  email: "",
  website: "",
  name: "",
  address: "",
  contactName: "",
};

type VendorAction =
  | { type: "SET_FIELD"; field: keyof VendorFormState; value: any }
  | { type: "RESET" };

function vendorReducer(
  state: VendorFormState,
  action: VendorAction
): VendorFormState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "RESET":
      return initialVendorState;
    default:
      return state;
  }
}

export const VendorFormContext = createContext<
  VendorFormState & { setField: <K extends keyof VendorFormState>(field: K, value: VendorFormState[K]) => void; resetForm: () => void }
>({} as any);

export function VendorFormProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(vendorReducer, initialVendorState);
  const setField = <K extends keyof VendorFormState>(field: K, value: VendorFormState[K]) =>
    dispatch({ type: "SET_FIELD", field, value });
  const resetForm = () => dispatch({ type: "RESET" });

  return (
    <VendorFormContext.Provider value={{ ...state, setField, resetForm }}>
      {children}
    </VendorFormContext.Provider>
  );
}
