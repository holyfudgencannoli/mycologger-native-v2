import { View } from 'react-native';
import { ScreenPrimative } from "@components/screen-primative";
import { useFocusEffect, useRoutePath } from "@react-navigation/native";
import { useCallback, useContext, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import PurchaseLogForm from './purchase-log-form';
import * as Item from '@db/items'
import { LinearGradient } from 'expo-linear-gradient';
import * as Form from '@custom/react-native-forms/src'
import { FormStateContext } from 'src/context/FormContext';
import { MyTabBar } from '@components/bottom-tabs';
import { tabs } from './types';
import { COLORS } from '@constants/colors';
import { CaseHelper } from '@utils/case-helper';
import { CONTAINER, FORM } from '@constants/styles';


export default function NewPurchaseLog({ navigation, state }) {

    const [purchaseLogs, setPurchaseLogs] = useState([])
    const [formVisible, setFormVisible] = useState(false)
    const [items, setItems] = useState([])
    const [vendorsNames, setVendorsNames] = useState([])
    const [brandNames, setBrandNames] = useState([])
    const db = useSQLiteContext();
    const path = useRoutePath();
    
    // const vendor = useContext(VendorFormStateContext)
    
    // const {
    //         brandName, setBrandName,
    //         brandWebsite, setBrandWebsite
    //     } = useContext(BrandFormStateContext)
    

    const { 
        setField, resetForm,
        item,
        id,
        isNew,
        name,
        category,
        subcategory,
        type,
    } = useContext(FormStateContext)

    const getItemNames = async() => {
        const TYPE = CaseHelper.toSnakeCase(decodeURIComponent(path.split('/')[2])).slice(0, -1)
        setField("type", TYPE)
        const data = await Item.getAllByType(db, TYPE)
        setItems([{ id: 999999, name: 'New Item'}, ...data])
    }

    useFocusEffect(
        useCallback(() => {
            getItemNames()
            return() => {
                resetForm()
                // vendor.setAddress('')
                // vendor.setContactName('')
                // vendor.setEmail('')
                // vendor.setName('')
                // vendor.setPhone('')
                // vendor.setWebsite('')
			}
        }, [])
    )

    return(
        <View style={CONTAINER.FULL}>
            
            <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 0.3, y: 0.9 }}
                colors={COLORS.BACKGROUND_GRADIENT.PRIMARY}
                style={{ flex: 1, padding: 16}}
            >
                <ScreenPrimative edges={[]} scroll>
                    <View>
                        <Form.Control name='name' label={`NEW ${CaseHelper.toCleanCase(type).toUpperCase()} \n  PURCHASE LOG`} labelStyle={FORM.TITLE}>
                            <Form.Select
                                style={{ color: 'rgba(255, 0, 155, 1)', width: '100%' }}
                                type='embed'
                                size='lg'
                                onValueChange={async(value: any) => {
                                    if (value.id === 999999) {
                                        setField("isNew", true)
                                        setField("item", null)
                                        // setField("id", null)
                                        setField("name", "")
                                        setField("category", "")
                                        setField("subcategory", "")           
                                        setFormVisible(true)

                                    } else {
                                        console.log(value)
                                        setField("isNew", false)
                                        setField("item", value)
                                        setField("id", value.id)
                                        setField("name", value.name)
                                        setField("category", value.category)
                                        setField("subcategory", value.subcategory)                                        
                                        setFormVisible(true)
                                    }

                                }}    
                                options={items}
                            />
                        </Form.Control>
                    {formVisible ? 
                        <PurchaseLogForm /> : 
                        <></>
                    }
                    </View>                            
                </ScreenPrimative>
            </LinearGradient>
            <MyTabBar navigation={navigation} state={navigation.getState()} tabs={tabs} />
        </View>
    )

}

