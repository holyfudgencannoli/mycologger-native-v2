import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-paper";
import { useTheme } from "@shared/hooks/useTheme";
import { useCallback, useEffect, useState, useMemo, useContext } from "react";
import { RouteProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";

import * as Recipe from "@features/recipes/services/recipe-repository";

import { ingredientProps, recipeProps } from "@features/recipes/types";
import { WEIGHT_UNITS, VOLUME_UNITS } from "@constants/units";
import { useRoute } from "@react-navigation/native";

import * as Form from "@custom/react-native-forms/src";
import { NavigationProps } from "@navigation/types";
import { ScreenPrimative } from "@components/screen-primative";
import { COLORS } from "@constants/colors";
import Button from "@components/button";
import { RecipeBatchFormContext } from "src/app/context/recipe-batch-form-context";
import { text } from "@config/constants/Theme";
import useTaskService from "@features/tasks/hooks/use-task-service";


export type RootStackParamList = {
  CreateRecipeBatch: { id: number; startTime?: string; endTime?: string };
};

export default function RecipeBatchForm({ setUnsaved }: { setUnsaved: (value: boolean) => void }) {
  const db = useSQLiteContext();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProps>();
  const Task = useTaskService();

  const route = useRoute<RouteProp<RootStackParamList, "CreateRecipeBatch">>();
  const { id, startTime, endTime } = route.params;

  // ------------ State ------------
  const [recipes, setRecipes] = useState<recipeProps[]>([]);
  const [recipe, setRecipe] = useState<recipeProps | null>(null);
  const [recipeBatchType, setRecipeBatchType] = useState<string>("");
  const [isWeight, setIsWeight] = useState<boolean>(false);

  const {
        setField, resetForm,
		recipeId,
		name,

		quantity,
		realWeightAmount,
		realWeightUnit,

		realVolume,
		realVolumeUnit,

		loss,
		notes } = useContext(RecipeBatchFormContext)

  // ------------ Fetch recipes on screen focus ------------
  const loadRecipes = async () => {
    const list: recipeProps[] = await Recipe.readAll(db);
    setRecipes(list);
  };

  useFocusEffect(
    useCallback(() => {
      loadRecipes();
      return () => {
        resetForm();
      };
    }, [])
  );

  // ------------ Fetch selected recipe ------------
  useEffect(() => {
    if (!recipeId) return;

    (async () => {
      const r = await Recipe.getById(db, recipeId);
      console.log(r);

      const unitVal = (r?.yield_unit ?? '').toString().toLowerCase();
      const weight = WEIGHT_UNITS.some(u => u.value.toLowerCase() === unitVal);
      console.log(weight ? "weight" : "volume");
      setIsWeight(weight);
      setRecipe(r);
    })();
  }, [recipeId]);

  // ------------ Compute Loss (memoized) ------------
  const computeLoss = () => {
    if (!recipe) return "0.0000";

    const qty = parseFloat(quantity) || 0;
    const rw = isWeight ? (parseFloat(realWeightAmount) || 0) : (parseFloat(realVolume) || 0);

    const expected = qty * recipe.yield_amount; 
    const lossVal = Math.max(0, expected - rw);

    return lossVal.toFixed(4);
  };

  // ------------ Compute Batch Name ------------
  useEffect(() => {
    if (!recipe) return;

    const qty = parseFloat(quantity) || 1;
    const batchAmount = qty * recipe.yield_amount;

    const newName = recipe.nute_concentration
      ? `${recipe.name} Batch (${recipe.nute_concentration * 100}% Nutrients)`
      : `${recipe.name} Batch`;

    if (name !== newName) setField('name', newName);
  }, [recipe, quantity]);


  // ------------ SUBMIT ------------
  const handleSubmit = async () => {
    try {
      console.log('Submitting Recipe Batch Form');

      await Task.createRecipeBatch({
        isWeight: isWeight,
        name: name,
        category: "recipe_batches",
        subcategory: "",
        par: 0,
        recipe_id: recipeId,
        quantity: parseFloat(quantity),
        real_volume: parseFloat(realVolume),
        real_volume_unit: realVolumeUnit,
        real_weight: parseFloat(realWeightAmount),
        real_weight_unit: realWeightUnit,
        loss: parseFloat(loss),
        batch_notes: notes,
        start_time: startTime,
        end_time: endTime,
        task_notes: notes,
        usage_notes: notes
    });

      navigation.navigate("Dashboard");
    } catch (err) {
      console.error('handleSubmit error:', err);
      throw err;
    }
  };

  // -----------------------------------------------------------------------
  // UI
  // -----------------------------------------------------------------------

  return (
    <ScreenPrimative edges={[]} scroll style={styles.surfaceMetaContainer}>
      <View style={styles.surfaceContainer}>
        <Text style={theme.formTitle}>New Batch From Recipe</Text>
      </View>
    
      <Form.Control
          name="recipeId">
        <Form.Select 
          style={{ width: '100%' }}
          selectedValue={recipeId}
          onValueChange={(value: recipeProps) => setField('recipeId', value.id)}
          options={recipes}
          placeholder="Select Recipe To Execute"
          size="md"
          type="embed"
        />
      </Form.Control>
      <Form.Control name='batchName' label="Batch Name" labelStyle={styles.label}>
        <Form.Input 
          value={name}
          style={{ width: '100%' }}
        />
      </Form.Control>
      
			<Form.Control labelStyle={styles.label} label="Recipe Batch Type" name="recipeBatchType">
					<Form.Select
						style={{ width: "100%", backgroundColor: "transparent" }}
						options={[
							{name: 'Agar Culture Media', value:'agar_culture_media'}, 
							{name: 'Spawn Culture Media', value:'spawn_culture_media'}, 
							{name: 'Liquid Culture Media', value:'liquid_culture_media'}, 
							{name: 'Substrate Bag', value:'substrate_bag'}, 
							{name: 'Substrate Log', value:'substrate_log'}, 
							{name: 'Fruiting Block', value:'fruiting_block'}
						]}
						placeholder="Select Recipe Batch Type"
						onValueChange={(v: string) => setRecipeBatchType(v)}
						size="md"
						type="embed"
					/>
			</Form.Control>

      {recipe ? 
      <>
      <Form.Control name="recipeQuantity">
        <Form.Input />
      </Form.Control>
        <View style={styles.surface}>
          <TextInput
            label="Quantity of Recipe"
            value={quantity}
            onChangeText={(text) => setField('quantity', text)}
            mode="outlined"
          />
        </View>

        {/* Real Weight + Volume */}
        <View style={styles.surfaceContainer}>
          <View style={styles.surface}>
            <Text style={styles.subtitle}>Real Yield</Text>
          </View>

          {isWeight ? 
          <>

            {/* //  Weight  */}
            <Form.Control labelStyle={styles.label} label="Recipe Yield Weight" name="recipeRealWeight">
              <Form.Input
                value={realWeightAmount}
                onChangeText={(text) => setField('realWeightAmount', text)}
                style={{ width: "50%", backgroundColor: "transparent", color: "white" }}
              />

              <Form.Select
                style={{ width: "50%", backgroundColor: "transparent" }}
                options={[...WEIGHT_UNITS]}
                onValueChange={(v: any) => setField('realWeightUnit', v.value)}
              />
            </Form.Control>

            {/* //  Volume */}
            <Form.Control labelStyle={styles.label} label="Recipe Yield Volume" name="recipeYieldVolume">
              <Form.Input
                value={realVolume}
                onChangeText={(text) => setField('realVolume', text)}
                style={{ width: "50%", backgroundColor: "transparent", color: "white" }}
              />

              <Form.Select
                style={{ width: "50%", backgroundColor: "transparent" }}
                options={[...VOLUME_UNITS]}
                onValueChange={(v: any) => setField('realVolumeUnit', v.value)}
              />
            </Form.Control>
          </> :
          <>
            {/* Volume */}
            <Form.Control labelStyle={styles.label} label="Recipe Yield Volume" name="recipeYieldVolume">
              <Form.Input
                value={realVolume}
                onChangeText={(text) => setField('realVolume', text)}
                style={{ width: "50%", backgroundColor: "transparent", color: "white" }}
              />

              <Form.Select
                style={{ width: "50%", backgroundColor: "transparent" }}
                options={[...VOLUME_UNITS]}
                onValueChange={(v: any) => setField('realVolumeUnit', v.value)}
              />
            </Form.Control>
            {/* Weight */}
            <Form.Control labelStyle={styles.label} label="Recipe Yield Weight" name="recipeRealWeight">
              <Form.Input
                value={realWeightAmount}
                onChangeText={(text) => setField('realWeightAmount', text)}
                style={{ width: "50%", backgroundColor: "transparent", color: "white" }}
              />

              <Form.Select
                style={{ width: "50%", backgroundColor: "transparent" }}
                options={[...WEIGHT_UNITS]}
                onValueChange={(v: any) => setField('realWeightUnit', v.value)}
              />
            </Form.Control>
          </>
          }
        </View>

        {/* Loss */}
        <View style={styles.surface}>
          <TextInput
            label="Loss"
            value={loss}
            mode="outlined"
            disabled
          />
					<Button viewStyle={{ marginTop: 12 }} color={COLORS.button.primary} title="Recalculate Loss" onPress={() => setField('loss', computeLoss())} />
        </View>

        {/* Notes */}
        <View style={styles.surface}>
          <TextInput
            label="Batch Notes"
            value={notes}
            onChangeText={(text) => setField('notes', text)}
            mode="outlined"
          />
        </View>
        <TouchableOpacity onPress={() => { console.log('Submit pressed (native)'); console.log('handleSubmit type:', typeof handleSubmit); handleSubmit(); }} style={{ margin: 36, padding: 12, backgroundColor: COLORS.button.primary, borderRadius: 6, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Submit</Text>
        </TouchableOpacity>   
      </>:
      <></>
      }
      </ScreenPrimative>
    

  );
}


// ---------------- STYLES ----------------

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "bold",
    color: "red",
    textShadowColor: "blue",
    textShadowRadius: 16
  },
  surface: {
    padding: 16,
  },
  surfaceContainer: {
    padding: 16,
  },
  surfaceMetaContainer: {
    width: 350,
    margin: "auto",
    marginTop: 16,
    paddingBottom: 32
  },
  subtitle: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "bold",
    color: "red",
    textShadowColor: "blue",
    textShadowRadius: 16
  }
});
