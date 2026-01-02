import { getDMMF } from "@prisma/internals";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { camelCase, kebabCase } from "change-case";
import { generateRouter } from "./generator/router";
import { generateSchemas } from "./generator/schema";
import { generateServices } from "./generator/service";
import { generateTypes } from "./generator/type";
import { pluralize } from "./utils";

export default async function scaffold(modelArg: string, dir: string) {
  const prismaSchemaPath = path.join(process.cwd(), "prisma/schema.prisma");
  const dmmf = await getDMMF({
    datamodel: readFileSync(prismaSchemaPath, { encoding: "utf-8" }),
  });

  const model = dmmf.datamodel.models.find((m) => m.name === modelArg);

  if (!model) {
    console.error(`Model ${modelArg} not found in schema`);
    process.exit(1);
  }

  // Naming conventions
  const ModelName = model.name;
  const modelName = camelCase(ModelName);
  const modelNames = pluralize(modelName);
  const folderName = kebabCase(ModelName);

  const targetDir = path.join(process.cwd(), dir, folderName);

  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  const schemasContent = generateSchemas(model, ModelName, modelNames);
  const typesContent = generateTypes(ModelName, modelNames);
  const servicesContent = generateServices(
    model,
    ModelName,
    modelName,
    modelNames
  );
  const routerContent = generateRouter(ModelName, modelName, modelNames);

  writeFileSync(path.join(targetDir, "schemas.ts"), schemasContent);
  writeFileSync(path.join(targetDir, "types.ts"), typesContent);
  writeFileSync(path.join(targetDir, "services.ts"), servicesContent);
  writeFileSync(path.join(targetDir, "router.ts"), routerContent);

  console.log("Done!");
}
