import * as Batch from '@features/recipe-batches/services/recipe-batch-repository'
import * as Item from '@features/items/services/item-repository'
import * as Task from './task-repository'
import * as Usage from '@features/usage-logs/services/usage-repository'
import * as Culture from '@features/cultures/services/culture-repository'
import { Alert } from 'react-native'
import * as cnv from '@utils/unitConversion'
import { SQLiteDatabase } from 'expo-sqlite'
import { ItemType } from '@features/items/types'
import { RecipeBatchType } from '@features/recipe-batches/types'

export type CreateCultureBatchParams = {
    quantity: string,
    type: string,
    recipe_batch_id: number,
	amount: string,
	unit: string,
    usage_amount: string,
    usage_unit: string,
    start_time: number,
    end_time: number,
    notes: string
}

export async function ExecuteCultureBatch(db: SQLiteDatabase, params: CreateCultureBatchParams) {
    await db.withTransactionAsync(async () => {

        let isWeight;

        if (params.type === 'spawn_culture') {
            isWeight = true;
        } else {
            isWeight = false;
        }
        
        const qty = parseInt(params.quantity);
            // const name = 
            if (isNaN(qty) || qty <= 0) {
                Alert.alert('Invalid Quantity', 'Please enter a valid positive number.');
                return;
            }

            const recipe_batch: RecipeBatchType = await Batch.getById(db, params.recipe_batch_id)
            let batch_log: ItemType = await Item.getById(db, recipe_batch.real_item_id)
            let usage_log_ids = []
            let task_log_ids = []
    
            const created_at = new Date().getTime()
            try {
                for (let i=0; i<qty; i++) {
    
                    await Culture.create({
                        db, 
                        type: params.type, 
                        recipe_batch_id: params.recipe_batch_id,
                        amount: parseFloat(params.amount),
                        unit: params.unit, 
                        last_updated: new Date().getTime(),
                        created_at:  new Date().getTime()
                    });
                    console.log('Using recipebatch ID:', params.recipe_batch_id);
    
                }                
                const use = params.quantity ? parseInt(params.quantity) * parseFloat(params.amount) : parseFloat(params.amount)
                console.log(use)
                
                const taskId = await Task.create(db, recipe_batch.name, params.start_time, params.end_time, params.notes)
                console.log(taskId)
                task_log_ids.push(taskId)
                
            
            const usageLogId = await Usage.create(
                db,
                'recipe_batch',
                batch_log.id,
                taskId,
                parseFloat(params.usage_amount),
                params.usage_unit?.toLowerCase() ?? "", 
                params.notes, 
                created_at 
            ) 
                let one = cnv.convertToBase({ value: batch_log.amount_on_hand, from: batch_log.inventory_unit })
                let two = cnv.convertToBase({ value: parseFloat(params.usage_amount), from: params.usage_unit })
                console.log('1: ', one)
                console.log('2: ', two) 

                
                let Amount = cnv.convertFromBase({

                    value: 
                        one - two,
                    to: 
                        batch_log.inventory_unit
                })
                console.log('Amount After Usage: ', Amount)
                let Unit = batch_log.inventory_unit
                console.log('Unit After Usage: ', Unit)

                await Item.update(
                    db, 
                    {
                        id: batch_log.id,
                        amount_on_hand: Amount,
                        inventory_unit: Unit,
                        last_updated: created_at,
                        total_usage: Task.add_usage(parseFloat(params.usage_amount)?? 0, params.usage_unit ?? batch_log.inventory_unit, two, params.usage_unit ?? batch_log.inventory_unit),
                        usage_unit: params.usage_unit
                    })
                
                console.log("Usage Log ID: ", usageLogId)
                usage_log_ids.push(usageLogId)
            } catch (error) {
                console.error('Failed to create cultures:', error);
                Alert.alert('Error', 'Failed to create one or more cultures. Please try again.');
            } 
    })
}