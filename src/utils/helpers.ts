export const buildUpdateQuery = (table: string, fields: Record<string, any>, idColumn: string, idValue: any) => {
    const keys = Object.keys(fields).filter(key => fields[key] !== undefined);
    if(keys.length === 0) return null;
    const setClauses = keys.map((key, index)=> {
       return `${key} = $${index + 1}`
    })

    const values = keys.map(key => fields[key]);
    values.push(idValue);

    const query = `UPDATE ${table} SET ${setClauses.join(", ")} WHERE ${idColumn} = $${values.length}`
    return {query, values}
}


