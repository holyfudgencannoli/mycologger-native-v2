// src/context/formReducer.ts
import { ItemType } from "@features/items/types";
import { BrandType } from "@features/brands/types";
import { VendorType } from "@features/vendors/types";

/* ---------- State ---------- */
export type FormState = {
  /* basic meta ----------------------------------------------------- */
  type: string;
  selectedRecipeBatchId: number;
  selectedRecipeBatchName: string;
  nuteConcentration: string;
  isNew: boolean;

  /* item selection ----------------------------------------------- */
  selectedItem: ItemType | null;
  id: number | null;

  /* form fields --------------------------------------------------- */
  name: string;
  category: string;
  subcategory: string;

  item: ItemType | null;
  items: ItemType[];
  itemId: number;

  formVisible: boolean;
  pickedImageUri: string;

  brand: BrandType | null;
  newBrand: boolean;

  purchaseQuantity: string;
  purchaseUnit: string;
  inventoryQuantity: string;
  inventoryUnit: string;
  cost: string;
  receiptPath: string;
  notes: string;

  vendorId: number;
  brandId: number;

  vendor: VendorType | null;
  vendors: VendorType[] | null;
  brands: BrandType[] | null;

  newVendor: boolean;

  image: any | null;          // you can replace `any` with a proper type
  images: any[];

  contentType: string;
  receiptMemo: string;
  purchaseDatetime: Date;
};

/* ---------- Initial State ---------- */
export const initialFormState: FormState = {
  /* meta ----------------------------------------------------------- */
  type: "",
  selectedRecipeBatchId: 0,
  selectedRecipeBatchName: "",
  nuteConcentration: "",
  isNew: false,

  /* selection ----------------------------------------------- */
  selectedItem: null,
  id: null,

  /* fields ----------------------------------------------------- */
  name: "",
  category: "",
  subcategory: "",

  item: null,
  items: [],
  itemId: 0,

  formVisible: false,
  pickedImageUri: "",

  brand: null,
  newBrand: false,

  purchaseQuantity: "",
  purchaseUnit: "",
  inventoryQuantity: "",
  inventoryUnit: "",
  cost: "",
  receiptPath: "",
  notes: "",

  vendorId: 0,
  brandId: 0,

  vendor: null,
  vendors: null,
  brands: null,

  newVendor: false,

  image: null,
  images: [],

  contentType: "",
  receiptMemo: "",
  purchaseDatetime: new Date(),
};



/* ---------- Actions ------------------------------------------- */
export type FormAction =
  | { type: "SET_FIELD"; field: keyof FormState; value: any }
  | { type: "RESET_FORM" };

/* ---------- Reducer -------------------------------------------- */
export function formReducer(
  state: FormState,
  action: FormAction
): FormState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };

    case "RESET_FORM":
      return initialFormState;

    default:
      return state;
  }
}


