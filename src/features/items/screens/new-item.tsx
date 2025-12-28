import { 
	useState,
	useCallback, 
	useContext, 
	useMemo,
	JSX
} from "react"

import { 
	StyleSheet, 
	View, 
	Button, 
	Alert, 
	Text
 } from 'react-native';

import { 
	RouteProp, 
	useFocusEffect, 
	useIsFocused,
	useRoute, 
	useRoutePath
} from '@react-navigation/native';

import { ScreenPrimative } from "@components/screen-primative";
import { LinearGradient } from "expo-linear-gradient";
import * as Form from '@custom/react-native-forms/src'
import { InventoryItemParamList } from "@navigation/types";
import { FormStateContext } from "src/app/context/form-context";
import { MyTabBar } from "@components/bottom-tabs";
import { tabs } from "../types";
import { COLORS } from "@constants/colors";
import { CaseHelper } from "@utils/case-helper";
import { CONTAINER, FORM } from "@constants/styles";
import useItemService from "../hooks/use-item-service";

type NavigationProps = RouteProp<InventoryItemParamList, 'New Item'>

export default function NewItem({ navigation, state }): JSX.Element {
  const [items, setItems] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const path = useRoutePath(); 
  const { params } = useRoute<NavigationProps>();
  const { msg, msg2 } = params;
	const itemService = useItemService();

  const TYPE = useMemo(() => {
    return  CaseHelper.toSnakeCase(decodeURIComponent(path.split('/')[2])).slice(0, -1)
  }, [path])

  const { 
    setField, resetForm,
    name, 
    category, 
    subcategory
  } = useContext(FormStateContext);

 
  

  async function getItems(type: string) {
    const data = await itemService.getAllByType(type);
    setItems(data);
  }

  const isFocused = useIsFocused();


  useFocusEffect(
		useCallback(() => {
      console.log(TYPE)
      console.log(msg)
      console.log(msg2)
      getItems(TYPE)
      
			return() => {
        resetForm()
			}
		}, [])
	)

  const onSubmit = async() => {
    const itemNames: string[] = items.map((item) => item.name)
    if (itemNames.includes(name)) {
      Alert.alert("Duplicate Item Creation", "Item Already Exists!")
    } else {
      const nowMs = new Date().getTime()
      const itemId = await itemService
      .create({
        name, 
        category, 
        subcategory, 
        type: TYPE, 
        created_at: nowMs, 
        amount_on_hand: null, 
        inventory_unit: null, 
        par: null, 
        last_updated: nowMs, 
        total_usage: null, 
        usage_unit: null
			});
      console.log(`${CaseHelper.toCleanCase(TYPE)} Created. ID: `, itemId)
      navigation.navigate("Dashboard")
    }
  };
  
    if (!isFocused) {
        return null;
    }

  return(
		<View style={CONTAINER.FULL}>	
			<LinearGradient
				start={{ x: 0, y: 0 }}
				end={{ x: 0.3, y: 0.9 }}
				colors={COLORS.BACKGROUND_GRADIENT.PRIMARY}
				style={{ ...CONTAINER.FULL, padding: 24}}
			>
	  	  <ScreenPrimative scroll edges={[]}>
					<Text style={FORM.TITLE}>
            NEW {CaseHelper.toCleanCase(TYPE).toLocaleUpperCase()}
          </Text>
          <Form.Control label='Item Name' labelStyle={FORM.LABEL} name='name'>
            <Form.Input size='lg' style={{ color: 'white', flex: 1 }} value={name} onChangeText={(text: string) => {setField("name", text)}}  />
          </Form.Control>
          <Form.Control label='Item Category' labelStyle={FORM.LABEL} name='category'>
            <Form.Input size='lg' style={{ color: 'white', flex: 1 }} value={category} onChangeText={(text: string) => {setField("category", text)}}  />
          </Form.Control>
          <Form.Control label='Item Subcategory' labelStyle={FORM.LABEL} name='subcategory'>
            <Form.Input size='lg' value={subcategory} style={{ color: 'white', flex: 1 }} onChangeText={(text: string) => {setField("subcategory", text)}}  />
          </Form.Control>
          <View style={{ marginTop: 36 }}>
            <Button color={'#f74a63cc'} title='Submit' onPress={onSubmit} />
          </View>
				</ScreenPrimative>
			</LinearGradient>	
      <MyTabBar navigation={navigation} state={navigation.getState()} tabs={tabs} />
		</View>
  )

}
