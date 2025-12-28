import { SQLiteDatabase, useSQLiteContext } from 'expo-sqlite'
import * as Batch from '@features/recipe-batches/services/recipe-batch-repository'
import * as Recipe from '@features/recipes/services/recipe-repository'
import * as Task from '@features/tasks/services/task-repository'
import * as Usage from '@features/usage-logs/services/usage-repository'
import * as Item from '@features/items/services/item-repository'
import { ingredientProps, recipeProps } from '@features/recipes/types'
import * as cnv from '@utils/unitConversion'



function add_usage (total_usage: number, total_usage_unit: string, new_usage_base: number, final_unit?: string): number {
    let one = cnv.convertToBase({ value: total_usage, from: total_usage_unit })
    let two = new_usage_base
    let three = one + two
    let four = cnv.convertFromBase({ value: three, to: final_unit? final_unit : total_usage_unit })

    return four
} 

function subtract_usage (total: number, unit: string, new_usage_base: number, final_unit?: string): number {
    let one = cnv.convertToBase({ value: total, from: unit })
    let two = new_usage_base
    let three = one - two
    let four = cnv.convertFromBase({ value: three, to: final_unit? final_unit : unit })

    return four
} 


export interface CreateRecipeBatchParams {
    isWeight: boolean,
    name: string,
    category: string,
    subcategory: string,
    par: number,
    recipe_id: number,
    quantity: number,
    real_volume: number,
    real_volume_unit: string,
    real_weight: number,
    real_weight_unit: string,
    loss: number,
    batch_notes: string,
    start_time: string,
    end_time: string,
    task_notes: string,
    usage_notes: string,
}

export async function ExecuteRecipe(db: SQLiteDatabase, params: CreateRecipeBatchParams) {
    await db.withTransactionAsync(async () => {                
        const created_at = new Date().getTime()

        const batchLogId = await Item.create(
                db,
                params.name,
                params.category,
                params.subcategory,
                'recipe_batches',
                created_at,
                params.isWeight ? params.real_weight : params.real_volume,
                params.isWeight ? params.real_weight_unit : params.real_volume_unit,
                0,
                created_at,
                0,
                params.isWeight ? params.real_weight_unit : params.real_volume_unit
            )

        console.log("Recipe Batch Inventory Log ID: ", batchLogId)

                    
        const recipeBatchId = await Batch.create(
            db, 
            params.quantity, 
            batchLogId,
            params.recipe_id,
            params.real_volume,
            params.real_volume_unit,
            params.real_weight,
            params.real_weight_unit,
            params.loss,
            params.name, 
            params.batch_notes, 
            created_at
        )
        console.log("Recipe Batch ID: ", recipeBatchId)

        
        const recipe: recipeProps = await Recipe.getById(
            db, 
            params.recipe_id
        )
        console.log("Recipe: ", recipe)
        
        const ingredients: ingredientProps[] = JSON.parse(recipe.ingredients ?? "[]")
        console.log("Ingredients: ", ingredients)
        
        
        const taskName = `Execute ${params.quantity * recipe.yield_amount} ${recipe.yield_unit} of ${recipe.name}`
        console.log('Task Name: ', taskName)
        
        const taskId = await Task.create(
            db, 
            taskName, 
            new Date(params.start_time).getTime(), 
            new Date(params.end_time).getTime(), 
            params.task_notes
        )
        console.log('Task ID: ', taskId)

        let usageLogIds: number[] = []


        for (let i = 0; i < ingredients.length; i++) {

            const ingredient: ingredientProps = ingredients[i];
            console.log("Ingredient: ", ingredient)

            const RM = await Item.getById(
                db, 
                ingredient.ingredientId
            )
            console.log("Raw Material Data: ", RM)
            const usageLogId = await Usage.create(
                db,
                'raw_material',
                ingredient.ingredientId,
                taskId,
                (params.quantity * ingredient.amount),
                ingredient.unit?.toLowerCase() ?? "", 
                params.usage_notes, 
                created_at
            ) 
            console.log('1234: ', RM.amount_on_hand)
            console.log('1234: ', RM.inventory_unit)
            console.log('1234: ', ingredient.amount)
            console.log('Usage Unit: ', ingredient.unit)
            let one = cnv.convertToBase({ value: RM.amount_on_hand, from: RM.inventory_unit  }) 
            let two = params.quantity * cnv.convertToBase({ value: ingredient.amount, from: ingredient.unit })
            console.log('1: ', one)
            console.log('2: ', two)
            
            
            let Amount = cnv.convertFromBase({
                value: 
                    (one - two),
                to: 
                    RM.inventory_unit
            })
            let Unit = RM.inventory_unit

            await Item.update(
                db, 
                {
                    id: ingredient.ingredientId,
                    amount_on_hand: Amount,
                    inventory_unit: Unit,
                    last_updated: created_at,
                    total_usage: add_usage(RM.total_usage, RM.usage_unit!==null ? RM.usage_unit : ingredient.unit, two, ingredient.unit),
                    usage_unit: ingredient.unit
                    
                })
            
            console.log("Usage Log ID: ", usageLogId)
            console.log(Amount)
            usageLogIds.push(usageLogId)   
        }


    })
}
