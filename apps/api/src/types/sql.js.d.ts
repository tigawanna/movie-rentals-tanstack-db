declare module 'sql.js' {
  export interface Database {
    run(sql: string): void;
    exec(sql: string): any[];
    close(): void;
  }

  export interface SqlJsStatic {
    Database: new (data?: ArrayBuffer) => Database;
  }

  export default function initSqlJs(config?: any): Promise<SqlJsStatic>;
}
