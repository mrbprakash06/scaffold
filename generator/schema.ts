import { pascalCase } from "change-case";
import { mapTypeToZod } from "../utils";

export function generateSchemas(
  model: any,
  ModelName: string,
  modelNames: string
) {
  const scalarFields = model.fields.filter(
    (f: any) => f.kind === "scalar" && !f.isGenerated
  );

  const createFields = scalarFields
    .map((f: any) => {
      return `  ${f.name}: ${mapTypeToZod(
        f.type,
        !f.isRequired,
        !f.isRequired
      )}`;
    })
    .join(",\n");

  const updateFields = scalarFields
    .map((f: any) => {
      return `  ${f.name}: ${mapTypeToZod(f.type, true, !f.isRequired)}`;
    })
    .join(",\n");

  const allScalarFields = model.fields.filter(
    (f: any) => f.kind === "scalar" && !f.isList
  );

  const queryFields = allScalarFields
    .map((f: any) => {
      return `  ${f.name}: ${mapTypeToZod(f.type, true, !f.isRequired, true)}`;
    })
    .join(",\n");

  const content = `import { z } from "zod";

export const create${ModelName}DtoSchema = z.object({
${createFields}
});

export const update${ModelName}DtoSchema = z.object({
${updateFields}
});

export const get${pascalCase(modelNames)}QuerySchema = z.object({
${queryFields},
  sortBy: z.enum([
    ${allScalarFields
      .flatMap((f: any) => [`"${f.name}"`, `"-${f.name}"`])
      .join(",\n    ")}
  ]).optional(),
});
`;

  return content;
}
