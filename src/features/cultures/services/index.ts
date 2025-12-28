import { CaseHelper } from "@shared/utils/case-helper"
import { CultureObject } from "../types"



export const getData = async(path, service): Promise<CultureObject[]> => {

    const TYPE = CaseHelper.toSnakeCase(path.split('/')[3])
    const objects: CultureObject[] = await service.readTByType(`${TYPE}_culture`)
    console.log(TYPE)  
    return objects
}