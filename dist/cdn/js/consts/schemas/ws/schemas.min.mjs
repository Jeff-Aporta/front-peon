import{z as t}from"zod";var s=t.looseObject({tipo:t.string().min(1).max(40),ts:t.string().max(40).optional(),datos:t.record(t.string(),t.unknown()).optional()});export{s as ZAvisoSchema};
