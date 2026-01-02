import { pascalCase } from "change-case";

export function generateTypes(ModelName: string, modelNames: string) {
  const PascalModelNames = pascalCase(modelNames);
  const content = `import { z } from "zod";
import { ${ModelName} } from "../../../../generated/prisma";
import Page from "../../../shared/page";
import {
  create${ModelName}DtoSchema,
  get${PascalModelNames}QuerySchema,
  update${ModelName}DtoSchema,
} from "./schemas";

export type Create${ModelName}Dto = z.infer<typeof create${ModelName}DtoSchema>;

export type Create${ModelName}ResponseDto = ${ModelName};

export type Update${ModelName}Dto = z.infer<typeof update${ModelName}DtoSchema>;

export type Update${ModelName}ResponseDto = ${ModelName};

export type Get${PascalModelNames}Query = z.infer<typeof get${PascalModelNames}QuerySchema>;

export type Get${PascalModelNames}ResponseDto = ${ModelName}[];

export type Get${ModelName}ResponseDto = ${ModelName};
`;

  return content;
}
