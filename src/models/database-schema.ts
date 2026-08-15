export interface Column {
  name: string;
  type: string;
  isPk: boolean;
  isFk: boolean;
  isUnique: boolean;
  notNull: boolean;
  note?: string;
  dbdefault?: string;
}

export interface Table {
  name: string;
  schema?: string;
  alias?: string;
  note?: string;
  headerColor?: string;
  columns: Column[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface Endpoint {
  tableName: string;
  fieldNames: string[];
  relation: '1' | '*' | '0..1';
}

export interface Relationship {
  id: string;
  name?: string;
  type: string; // '<-', '->', '-', '<>'
  endpoints: [Endpoint, Endpoint];
}

export interface DatabaseSchema {
  tables: Table[];
  relationships: Relationship[];
}

export interface ParseResult {
  success: boolean;
  schema?: DatabaseSchema;
  error?: {
    message: string;
    location?: {
      start: { line: number; column: number };
      end: { line: number; column: number };
    };
  };
}
