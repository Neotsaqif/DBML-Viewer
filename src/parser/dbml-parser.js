import { Parser } from '@dbml/core';
export class DbmlParser {
    static parse(dbmlCode) {
        if (!dbmlCode || !dbmlCode.trim()) {
            return {
                success: true,
                schema: { tables: [], relationships: [] }
            };
        }
        try {
            const database = Parser.parseDBMLToJSON(dbmlCode);
            const tables = [];
            const relationships = [];
            if (database && database.tables) {
                database.tables.forEach((t) => {
                    const columns = (t.fields || []).map((f) => ({
                        name: f.name,
                        type: f.type?.type_name || f.type || 'varchar',
                        isPk: !!f.pk,
                        isFk: false, // Will mark when processing refs
                        isUnique: !!f.unique,
                        notNull: !!f.not_null,
                        note: f.note,
                        dbdefault: f.dbdefault?.value
                    }));
                    tables.push({
                        name: t.name,
                        schema: t.schemaName,
                        alias: t.alias,
                        note: t.note,
                        headerColor: t.headerColor,
                        columns
                    });
                });
            }
            if (database && database.refs) {
                database.refs.forEach((r, idx) => {
                    if (r.endpoints && r.endpoints.length === 2) {
                        const ep1 = r.endpoints[0];
                        const ep2 = r.endpoints[1];
                        // Mark FK columns
                        const table1 = tables.find(t => t.name === ep1.tableName);
                        if (table1) {
                            ep1.fieldNames.forEach((fn) => {
                                const col = table1.columns.find(c => c.name === fn);
                                if (col && !col.isPk)
                                    col.isFk = true;
                            });
                        }
                        const table2 = tables.find(t => t.name === ep2.tableName);
                        if (table2) {
                            ep2.fieldNames.forEach((fn) => {
                                const col = table2.columns.find(c => c.name === fn);
                                if (col && !col.isPk)
                                    col.isFk = true;
                            });
                        }
                        relationships.push({
                            id: `ref_${idx}`,
                            name: r.name,
                            type: r.onDelete || '-',
                            endpoints: [
                                {
                                    tableName: ep1.tableName,
                                    fieldNames: ep1.fieldNames,
                                    relation: ep1.relation || '*'
                                },
                                {
                                    tableName: ep2.tableName,
                                    fieldNames: ep2.fieldNames,
                                    relation: ep2.relation || '1'
                                }
                            ]
                        });
                    }
                });
            }
            return {
                success: true,
                schema: { tables, relationships }
            };
        }
        catch (err) {
            return {
                success: false,
                error: {
                    message: err.message || 'Syntax Error in DBML code',
                    location: err.location
                }
            };
        }
    }
}
