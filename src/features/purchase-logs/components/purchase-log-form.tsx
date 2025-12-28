import { useState, useCallback, useContext } from "react"
import { View, Button, Alert } from 'react-native';
import { useFocusEffect, useNavigation, useRoutePath } from '@react-navigation/native';
// import UploadReceipt from "../UploadReceipt";
// import CreateVendor from "./CreateVendor";
// import * as PurchLog from '@db/purchase-logs'
// import * as Vendor from '@features/vendors'
// import * as Brand from '@db/brands'
import { useSQLiteContext } from "expo-sqlite";

import * as Form from '@custom/react-native-forms/src'
import { INV_UNITS, PUR_UNITS } from "@constants/units";
import { CaseHelper } from "@utils/case-helper";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { RootDrawerParamsList } from "@navigation/types";
import { FormStateContext } from "src/app/context/form-context";
import { LinearGradient } from "expo-linear-gradient";
import { ReceiptUploader } from "@components/upload-receipt";
import { saveReceiptWithSAF } from "@utils/database-utils";
import { COLORS } from "@constants/colors";
// import NewBrandForm from "@features/brands/new-brand-form";
// import NewVendorForm from "@features/vendors/new-vendor-form";
import { BrandFormState, BrandFormContext } from "src/app/context/brand-form-context";
import { VendorFormState, VendorFormContext } from "src/app/context/vendor-form-context";
import { FORM } from "@constants/styles";
import useItemService from "../../items/hooks/use-item-service";
import useBrandService from "@features/brands/hooks/use-brand-service";
import usePurchaseLogService from "@features/purchase-logs/hooks/use-purchase-log-service";
import { PurchaseLogType } from "@features/purchase-logs/types";
import useVendorService from "@features/vendors/hooks/use-vendor-service";
import { abortWithAlert, calculateAmount, getOrCreateBrand, getOrCreateVendor, isDuplicateName } from "../services/utils";

type NavigationProps = DrawerNavigationProp<RootDrawerParamsList>




export default function PurchaseLogForm() {
    const itemService = useItemService();
    const brandService = useBrandService();
    const vendorService = useVendorService();
    const purchaseLogService = usePurchaseLogService();
    // const{ user, token } = useAuth();
    const db = useSQLiteContext();
    const navigation = useNavigation<NavigationProps>()
    const path = useRoutePath();

    // const navigation = useNavigation();    
    const [items, setItems] = useState([])
    const [newBrand, setNewBrand] = useState(false)

    const [vendors, setVendors] = useState([])
    const [brands, setBrands] = useState([])
    const [newVendor, setNewVendor] = useState(false)

    
    const [purchaseDatetime, setPurchaseDatetime] = useState(new Date())

    const { 
        setField, resetForm,
        id,
        image,
        brand,
        vendor,
        item,
        isNew,
        name,
        category,
        subcategory,
        purchaseQuantity,
        purchaseUnit,
        inventoryQuantity,
        inventoryUnit,
        cost,
        notes,
        vendorId,
        brandId 
    } = useContext(FormStateContext);

    const brandState = useContext(BrandFormContext);

    const vendorState = useContext(VendorFormContext);

  
    
    const getData = async() => {
        const data = await itemService.readAll()
        setItems(data)
    }


    async function getVendors() {
        const vendor_rows = await vendorService.readAll()
        setVendors([{id: 999999, name: 'New Vendor'}, {id: 0, name: 'Self'}, ...vendor_rows])
        return vendor_rows
    }

    async function getBrands() {
        const brand_rows = await brandService.readAll()
        setBrands([{id: 999999, name: 'New Brand'}, {id: 0, name: 'Self'}, ...brand_rows])
        return brand_rows
    }

    useFocusEffect(
        useCallback(() => {
            getData()
            getVendors()
            getBrands()
            console.log(
                image,
                brand, 
                vendor,
                item, 
                isNew,
                name, 
                category,
                subcategory,
                purchaseQuantity,
                purchaseUnit,
                inventoryQuantity,
                inventoryUnit,
                cost,
                notes,
                vendorId
            )
            return() => {
                resetForm();
            }

        }, [])
    )


		const handleSubmit = async () => {
			try {
				/* ---------- 1. Validation ---------- */
				if (!image) return abortWithAlert("Error", "Please select a receipt image");

				// Duplicate checks – only run when creating new entities.
				if (isNew && isDuplicateName(items, name))
					return abortWithAlert("Duplicate Item Creation", "Item Already Exists!");

				if (newBrand && isDuplicateName(brands, brandState.brandName))
					return abortWithAlert("Duplicate Brand Creation", "Brand Already Exists!");

				if (newVendor && isDuplicateName(vendors, vendorState.name))
					return abortWithAlert("Duplicate Vendor Creation", "Vendor Already Exists!");

				/* ---------- 2. Resolve IDs ---------- */
				const createdAt = Date.now();
				const type = CaseHelper.toSnakeCase(decodeURIComponent(path.split("/")[2])).slice(0, -1) as PurchaseLogType<string>;

				// Brand & Vendor – create if needed.
				const brandId = brand.id !== 0 ? await getOrCreateBrand(db, brandState, brand?.id) : 0;
				const vendorId = vendor.id !== 0 ? await getOrCreateVendor(db, vendorState, vendor?.id) : 0;

				/* ---------- 3. Item handling ---------- */
				let itemId: number | undefined;
				let amountOnHand: number;
				let inventoryUnitUsed: string;

				if (id !== null && id !== 999999) {
					// Existing item – update its quantity.
					const existing = await itemService.getById(id);

					const { amount, unit } = calculateAmount(
						existing.inventory_unit ?? "",
						parseFloat(purchaseQuantity),
						parseFloat(inventoryQuantity),
                        existing.amount_on_hand ?? 0,
						inventoryUnit
					);

					await itemService.update({
						id,
						amount_on_hand: amount,
						inventory_unit: unit,
						last_updated: createdAt,
					});

					itemId = id;
					amountOnHand = amount;
					inventoryUnitUsed = unit;
				} else if (isNew) {
					// New item – create it.
					const { amount, unit } = calculateAmount(
						"",
						parseFloat(purchaseQuantity),
						parseFloat(inventoryQuantity),
                        0,
						inventoryUnit
					);

					itemId = await itemService.create({
						name,
						category,
						subcategory,
						type,
                        created_at: createdAt,
                        amount_on_hand: amount,
						inventory_unit: unit,
						par: 0,
						last_updated: createdAt,
						total_usage: 0,
						usage_unit: unit
					});
					amountOnHand = amount;
					inventoryUnitUsed = unit;
				}

				/* ---------- 4. Persist receipt image ---------- */
				const receiptPath = await saveReceiptWithSAF(image, `receipt_image_${createdAt}`);

				/* ---------- 5. Create purchase log ---------- */
				await purchaseLogService.create({
					type,
					item_id: itemId,
					created_at: createdAt,
					purchase_date: purchaseDatetime.getTime(),
					purchase_unit: purchaseUnit,
					purchase_amount: parseFloat(purchaseQuantity),
					inventory_unit: inventoryUnit,
					inventory_amount: parseFloat(inventoryQuantity),
					vendor_id: vendorId, // original vendor id (may be 0 for “Self”)
					brand_id: brandId,
					receipt_uri: receiptPath,
					cost: parseFloat(cost)
            });

				/* ---------- 6. Success & navigation ---------- */
				navigation.navigate("Dashboard");
				console.log(
					`Success! ${purchaseQuantity} ${purchaseUnit} of ${CaseHelper.toCleanCase(type)} ${name} added to your inventory. Great Work!`
				);
			} catch (error) {
				console.error(error);
				Alert.alert("Unexpected error", "Something went wrong while saving the purchase log.");
			}
		};

    return (
        <>
            {
                isNew ?
                <Form.Control labelStyle={FORM.LABEL} label='Item Name' name='name'>
                    <Form.Input style={{ backgroundColor:'transparent', width: '100%' }} value={name} onChangeText={(text) => setField('name', text)}  />
                </Form.Control> :
                <></>
            }
            <Form.Control labelStyle={FORM.LABEL} label='Item Category' name='category'>
                <Form.Input style={{ backgroundColor:'transparent', width: '100%' }} value={isNew ? category : item.category} onChangeText={
                    isNew ? 
                    (text) => setField('category', text) : null
                }  />
            </Form.Control>
            <Form.Control label='Item Subcategory' labelStyle={FORM.LABEL} name='subcategory'>
                <Form.Input style={{ backgroundColor:'transparent', width: '100%' }} value={isNew ? subcategory : item.subcategory} onChangeText={
                    isNew ? 
                    (text) => setField('subcategory', text) : null
                }  />
            </Form.Control>
            <Form.Control name="brand" label="Brand" labelStyle={FORM.LABEL} >
                <Form.Select
                    size="sm" 
                    style={{ width: '100%', backgroundColor: 'transparent' }}
                    onValueChange={(value: any)=> {
                        if (value.id === 999999) {
                            setField('brand', null)
                            setNewBrand(true)
                        } else{
                            setField('brand', value)
                            setNewBrand(false)
                        }
                    }}
                    options={brands}
                />
            </Form.Control>
            {
                newBrand ? 
                <NewBrandForm /> :
                <></>
            }
            <Form.Control labelStyle={FORM.LABEL} label="Purchase Quantity" name="purchase_quantity" >
                <Form.Input
                    value={purchaseQuantity}
                    onChangeText={(text) => setField('purchaseQuantity', text)} 
                    style={{ width: '50%', backgroundColor: 'transparent', color: 'white' }}
                />
                <Form.Select
                    style={{ width: '50%', backgroundColor: 'transparent' }} 
                    placeholder="Select Unit"
                    options={[...PUR_UNITS]}
                    onValueChange={(value: any) => {
                        setField('purchaseUnit', value.value)
                        console.log(value.value)
                    }}
                />
            </Form.Control>
            <Form.Control labelStyle={FORM.LABEL} label="Inventory Quantity" name="inventory_quantity" >
                <Form.Input
                    value={inventoryQuantity}
                    onChangeText={(text) => setField('inventoryQuantity', text)} 
                    style={{ width: '50%', backgroundColor: 'transparent' }}
                />
                <Form.Select
                    style={{ width: '50%', backgroundColor: 'transparent' }} 
                    placeholder="Select Unit"
                    options={[...INV_UNITS]}
                    onValueChange={(value: any) => {
                        setField('inventoryUnit', value.value)
                        console.log(value.value)
                    }}
                />
            </Form.Control>
            <Form.Control labelStyle={FORM.LABEL} label="Cost" name="cost" >
                <Form.Input 
                    value={cost}
                    onChangeText={(text) => setField('cost', text)}
                     style={{ backgroundColor: 'transparent', width: '100%' }} 
                />
            </Form.Control>
            <Form.Control name="vendor" label="Vendor" labelStyle={FORM.LABEL}>
                <Form.Select 
                    style={{ width: '100%', backgroundColor: 'transparent' }}
                    onValueChange={(value: any)=> {
                        if (value.id === 999999) {
                            setField('vendor', null)
                            setNewVendor(true)
                        } else{
                            setField('vendor', value)
                            setNewVendor(false)
                        }
                    }}    
                    options={vendors}
                />
            </Form.Control>
            {
                newVendor ? 
                <NewVendorForm /> :
                <></>
            }
            <Form.Control name="notes" label="Notes" labelStyle={FORM.LABEL}>
                <Form.Input 
                    multiline
                    value={notes}
                    onChangeText={(text) => setField('notes', text)}
                    style={{ backgroundColor: 'transparent', width: '100%' }} 
                />
            </Form.Control>
            <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 0.3, y: 0.9 }}
                colors={COLORS.BACKGROUND_GRADIENT.PRIMARY}
                style={{ flex: 1, padding: 16}}
            >
                <ReceiptUploader />
            </LinearGradient>
            <View style={{ marginTop: 84 }}>
                <Button color={COLORS.button.primary} title='Submit' onPress={handleSubmit} />
            </View>
        </>
    )
}



  // item: {
  //   width: "30%",        // 3 items per row
  //   aspectRatio: 1,      // makes it square
  //   marginBottom: 10,
  //   backgroundColor: "#4682B4",
  //   justifyContent: "center",
  //   alignItems: "center",
  //   borderRadius: 8,
  // },